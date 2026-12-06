/**
 * Consent-gated analytics: Google Analytics 4 (with Consent Mode v2) and the
 * Meta Pixel. Nothing third-party loads until the visitor accepts; a decline
 * is remembered and nothing loads at all.
 *
 * Configuration comes from data attributes on [data-analytics-config], which
 * Analytics.astro renders only when PUBLIC_GA_MEASUREMENT_ID and/or
 * PUBLIC_META_PIXEL_ID are set. Without it this module only wires up
 * [data-track] click events (which are then dropped, as nothing listens).
 */
import { track, type TrackDetail } from '@/scripts/track';

type Choice = 'granted' | 'denied';

interface StoredConsent {
  choice: Choice;
  /** ISO date of the decision, kept for audit and future re-prompting. */
  at: string;
  version: number;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: FbqStub;
    _fbq?: FbqStub;
  }
}

interface FbqStub {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: FbqStub;
  loaded: boolean;
  version: string;
}

const STORAGE_KEY = 'anjora-consent';
/** Bump when the purposes change so everyone is asked again. */
const CONSENT_VERSION = 1;

/* ---- storage ------------------------------------------------------------ */
function readConsent(): Choice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.version !== CONSENT_VERSION) return null;
    return parsed.choice === 'granted' || parsed.choice === 'denied' ? parsed.choice : null;
  } catch {
    return null;
  }
}

function writeConsent(choice: Choice): void {
  try {
    const value: StoredConsent = { choice, at: new Date().toISOString(), version: CONSENT_VERSION };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* storage blocked: the choice applies to this page view only */
  }
}

function injectScript(src: string): void {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.append(script);
}

/* ---- Google Analytics 4 ------------------------------------------------- */
let gaLoaded = false;

function ensureGtagStub(): void {
  window.dataLayer = window.dataLayer ?? [];
  if (!window.gtag) {
    // gtag.js expects the `arguments` object itself on the data layer.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
}

function loadGA(id: string): void {
  if (gaLoaded) return;
  gaLoaded = true;
  ensureGtagStub();
  const gtag = window.gtag!;
  // Consent Mode v2: defaults first, then the visitor's grant.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500,
  });
  gtag('consent', 'update', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  });
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });
  injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
}

/* ---- Meta Pixel --------------------------------------------------------- */
let pixelLoaded = false;

function loadPixel(id: string): void {
  if (pixelLoaded) return;
  pixelLoaded = true;
  if (!window.fbq) {
    const fbq = function fbq(...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as FbqStub;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
  }
  window.fbq('consent', 'grant');
  window.fbq('init', id);
  window.fbq('track', 'PageView');
  injectScript('https://connect.facebook.net/en_US/fbevents.js');
}

/** Map site events to Meta's standard events where one fits. */
const PIXEL_EVENTS: Record<string, string> = {
  generate_lead: 'Lead',
  whatsapp_click: 'Contact',
  phone_click: 'Contact',
  email_click: 'Contact',
};

function forward({ event, params }: TrackDetail): void {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined));
  if (gaLoaded && window.gtag) window.gtag('event', event, clean);
  if (pixelLoaded && window.fbq) {
    const standard = PIXEL_EVENTS[event];
    if (standard) window.fbq('track', standard, clean);
    else window.fbq('trackCustom', event, clean);
  }
}

/* ---- [data-track] delegation ------------------------------------------- */
function initClickTracking(): void {
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-track]') : null;
      if (!target) return;
      const event = target.dataset.track;
      if (!event) return;
      const label =
        target.dataset.trackLabel ??
        target.getAttribute('aria-label') ??
        target.textContent?.replace(/\s+/g, ' ').trim().slice(0, 80);
      const href = target instanceof HTMLAnchorElement ? target.href : undefined;
      track(event, { label, link_url: href, page_path: location.pathname });
    },
    { capture: true },
  );
}

/* ---- banner ------------------------------------------------------------- */
function initBanner(config: HTMLElement): void {
  const gaId = config.dataset.ga || '';
  const pixelId = config.dataset.pixel || '';
  const banner = config;
  const acceptBtn = banner.querySelector<HTMLButtonElement>('[data-consent-accept]');
  const declineBtn = banner.querySelector<HTMLButtonElement>('[data-consent-decline]');
  let returnFocus: HTMLElement | null = null;

  const apply = (choice: Choice) => {
    if (choice !== 'granted') return;
    if (gaId) loadGA(gaId);
    if (pixelId) loadPixel(pixelId);
  };

  const show = (focus: boolean) => {
    banner.hidden = false;
    document.documentElement.dataset.fab = 'hidden';
    requestAnimationFrame(() => banner.classList.add('is-visible'));
    if (focus) acceptBtn?.focus();
  };

  const hide = () => {
    banner.classList.remove('is-visible');
    banner.hidden = true;
    delete document.documentElement.dataset.fab;
    returnFocus?.focus();
    returnFocus = null;
  };

  const decide = (choice: Choice) => {
    const previous = readConsent();
    writeConsent(choice);
    hide();
    if (choice === 'granted') apply('granted');
    // Withdrawing consent: stop GA4 storage now, then reload so no tag runs.
    else if (previous === 'granted' && (gaLoaded || pixelLoaded)) {
      window.gtag?.('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      });
      window.fbq?.('consent', 'revoke');
      location.reload();
    }
  };

  acceptBtn?.addEventListener('click', () => decide('granted'));
  declineBtn?.addEventListener('click', () => decide('denied'));
  banner.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && readConsent()) hide();
  });

  // Footer "Cookie settings" (and any other [data-consent-open]) reopens it.
  document.querySelectorAll<HTMLElement>('[data-consent-open]').forEach((el) => {
    el.hidden = false;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      returnFocus = el;
      show(true);
    });
  });

  const stored = readConsent();
  if (stored) apply(stored);
  else show(false);
}

/* ---- boot --------------------------------------------------------------- */
export function initAnalytics(): void {
  initClickTracking();
  window.addEventListener('anjora:track', (e) => forward((e as CustomEvent<TrackDetail>).detail));
  const config = document.querySelector<HTMLElement>('[data-analytics-config]');
  if (config) initBanner(config);
}
