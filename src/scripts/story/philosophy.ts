/**
 * The ANJORA philosophy — pinned, scroll-scrubbed sequence ([data-philosophy]).
 *
 * Desktop (≥64em wide, ≥37.5em tall, motion allowed): the stage is held by
 * CSS `position: sticky` inside a tall track (heights come from CSS, so the
 * page never jumps when this script loads, and no pin-spacer moves the
 * sections below). GSAP + ScrollTrigger are imported only when the section
 * nears the viewport, then scrub one timeline across the track:
 *
 *   each big letter RISES from behind the level line as the previous one
 *   settles back below it; the value's name, Devanagari, meaning and
 *   "in practice" line cross-fade beside it; a thin level line fills and the
 *   purple triangle marks progress; the index highlights the current value.
 *
 * Everywhere else (mobile, tablet, short screens, reduced motion, no JS) the
 * CSS shows six static panels and this script does nothing.
 */

type GsapModule = typeof import('gsap');
type ScrollTriggerModule = typeof import('gsap/ScrollTrigger');
type Gsap = GsapModule['gsap'];
type ScrollTriggerStatic = ScrollTriggerModule['ScrollTrigger'];
type ScrollTriggerInstance = InstanceType<ScrollTriggerStatic>;

/** Must match the pinned-layout media query in Philosophy.astro. */
export const PIN_QUERY =
  '(scripting: enabled) and (min-width: 64em) and (min-height: 37.5em) and (prefers-reduced-motion: no-preference)';

/** Share of each value's scroll segment spent changing to the next value. */
const SWAP = 0.42;
const ACTIVE = 'is-active';

let libs: Promise<{ gsap: Gsap; ScrollTrigger: ScrollTriggerStatic }> | null = null;

function loadGsap() {
  libs ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return libs;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

class PhilosophySequence {
  private readonly track: HTMLElement;
  private readonly values: HTMLElement[];
  private readonly links: HTMLAnchorElement[];
  private readonly mq = window.matchMedia(PIN_QUERY);
  private ctx: ReturnType<Gsap['context']> | null = null;
  private st: ScrollTriggerInstance | null = null;
  private refreshAll: (() => void) | null = null;
  private active = 0;
  private near = false;
  private building = false;

  constructor(private readonly root: HTMLElement) {
    this.track = root.querySelector<HTMLElement>('[data-ph-track]')!;
    this.values = Array.from(root.querySelectorAll<HTMLElement>('[data-ph-value]'));
    this.links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-ph-link]'));

    this.links.forEach((link) => link.addEventListener('click', (e) => this.onIndexClick(e, link)));

    // Load and build only when the section is about to be seen.
    new IntersectionObserver(
      ([entry]) => {
        this.near = entry.isIntersecting;
        if (this.near) this.enable();
      },
      { rootMargin: '120% 0px 120% 0px' },
    ).observe(root);

    this.mq.addEventListener('change', () => (this.mq.matches ? this.near && this.enable() : this.disable()));

    // Clean up when leaving the page; rebuild if it is restored from bfcache.
    window.addEventListener('pagehide', () => this.disable());
    window.addEventListener('pageshow', (e) => {
      if (e.persisted && this.near) this.enable();
    });

    // Content above (fonts, accordions, the hero) can change height after
    // load: keep the scroll positions true without waiting for a resize.
    if ('ResizeObserver' in window) {
      let t = 0;
      let lastH = document.body.offsetHeight;
      new ResizeObserver(() => {
        const h = document.body.offsetHeight;
        if (h === lastH) return;
        lastH = h;
        window.clearTimeout(t);
        t = window.setTimeout(() => this.refreshAll?.(), 150);
      }).observe(document.body);
    }
  }

  private get pinned() {
    return this.mq.matches && this.root.dataset.phStatic === undefined;
  }

  private async enable() {
    if (this.ctx || this.building || !this.pinned) return;
    this.building = true;
    let api: Awaited<ReturnType<typeof loadGsap>>;
    try {
      api = await loadGsap();
    } catch {
      // Could not load the motion library: fall back to the static panels.
      this.root.dataset.phStatic = '';
      this.building = false;
      return;
    }
    this.building = false;
    if (this.ctx || !this.pinned) return;
    this.build(api.gsap, api.ScrollTrigger);
  }

  private build(gsap: Gsap, ScrollTrigger: ScrollTriggerStatic) {
    const n = this.values.length;
    const letters = this.values.map((v) => v.querySelector<HTMLElement>('[data-ph-letter]')!);
    const parts = this.values.map((v) => Array.from(v.querySelectorAll<HTMLElement>('[data-ph-part]')));
    const fill = this.root.querySelector<HTMLElement>('[data-ph-fill]');
    const pointer = this.root.querySelector<HTMLElement>('[data-ph-pointer]');

    this.ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

      // One unit of timeline per value; the swap to value k is centred on k.
      tl.to({}, { duration: n }, 0);
      if (fill) tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: n }, 0);
      // x/y: 0 replace the CSS pre-state transforms (GSAP would add to them).
      if (pointer) tl.fromTo(pointer, { x: 0, xPercent: -100 }, { xPercent: 0, duration: n }, 0);

      gsap.set(letters, { y: 0, yPercent: (i: number) => (i === 0 ? 0 : 104) });
      gsap.set(parts.slice(1).flat(), { opacity: 0, y: 28 });

      for (let k = 1; k < n; k++) {
        const at = k - SWAP / 2;
        // The current letter settles back below the line…
        tl.to(letters[k - 1], { yPercent: 104, duration: SWAP * 0.48, ease: 'power2.in' }, at);
        tl.to(
          parts[k - 1],
          { opacity: 0, y: -16, duration: SWAP * 0.42, ease: 'power1.in', stagger: SWAP * 0.06 },
          at,
        );
        // …and the next one rises from behind it and holds.
        tl.fromTo(
          letters[k],
          { yPercent: 104 },
          { yPercent: 0, duration: SWAP * 0.52, ease: 'power3.out', immediateRender: false },
          at + SWAP * 0.48,
        );
        tl.fromTo(
          parts[k],
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: SWAP * 0.5,
            ease: 'power3.out',
            stagger: SWAP * 0.08,
            immediateRender: false,
          },
          at + SWAP * 0.45,
        );
      }

      tl.eventCallback('onUpdate', () => this.setActive(clamp(Math.floor(tl.time()), 0, n - 1)));

      this.st = ScrollTrigger.create({
        trigger: this.track,
        start: 'top top',
        end: 'bottom bottom',
        animation: tl,
        scrub: 0.6,
        invalidateOnRefresh: true,
      });
    }, this.root);

    this.refreshAll = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(() => this.refreshAll?.()).catch(() => {});
  }

  private disable() {
    if (!this.ctx) return;
    this.ctx.revert(); // kills the ScrollTrigger and removes every inline style
    this.ctx = null;
    this.st = null;
    this.refreshAll = null;
    this.setActive(0);
  }

  private setActive(i: number) {
    if (i === this.active && this.values[i]?.classList.contains(ACTIVE)) return;
    this.active = i;
    this.values.forEach((v, j) => v.classList.toggle(ACTIVE, j === i));
    this.links.forEach((link, j) => {
      if (j === i) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
  }

  /** Index: scroll to the middle of that value's hold, rather than jumping. */
  private onIndexClick(e: MouseEvent, link: HTMLAnchorElement) {
    if (!this.pinned) return; // static panels: the native anchor jump is right
    e.preventDefault();
    const n = this.values.length;
    const i = Number(link.dataset.phLink) || 0;
    let start: number;
    let end: number;
    if (this.st) {
      start = this.st.start;
      end = this.st.end;
    } else {
      start = this.track.getBoundingClientRect().top + window.scrollY;
      end = start + this.track.offsetHeight - window.innerHeight;
    }
    // Hold centres sit between the swaps (value 0 just after the pin begins).
    const t = i === 0 ? SWAP / 2 : i + 0.5;
    window.scrollTo({ top: start + (end - start) * (t / n), behavior: 'smooth' });
  }
}

export function initPhilosophy(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-philosophy]').forEach((el) => {
    if (el.dataset.phInit !== undefined) return;
    el.dataset.phInit = '';
    new PhilosophySequence(el);
  });
}
