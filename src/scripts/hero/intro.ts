/**
 * Home hero behaviour.
 *
 * 1. Intros that start below the fold (the symbol and wordmark on phones) are
 *    held on their first frame and played when they scroll into view.
 * 2. On capable desktops, three.js is fetched once the page has painted and
 *    the browser is idle; the WebGL badge then crossfades over the SVG badge
 *    in the same pose, once the CSS intro has finished.
 *
 * Without JavaScript, or when anything here fails, the CSS/SVG hero stands on
 * its own: every element ends fully visible.
 */

type HeroScene = import('./scene').HeroScene;

const WIDE = '(min-width: 64em)';

export function initHero(hero: HTMLElement): void {
  if (hero.dataset.heroInit) return;
  hero.dataset.heroInit = 'true';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) holdOffscreenIntros(hero);
  setupWebGL(hero);
}

/* ---- 1. Below-the-fold intros ------------------------------------------- */

function holdOffscreenIntros(hero: HTMLElement) {
  if (!('IntersectionObserver' in window) || typeof Element.prototype.getAnimations !== 'function') return;

  const vh = window.innerHeight;
  hero.querySelectorAll<HTMLElement>('[data-hero-hold]').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.82) return; // in view: the intro plays as authored

    const animations = el.getAnimations({ subtree: true });
    if (!animations.length) return;
    animations.forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });

    // Skip lead-in delays that only made sense in the first-paint sequence.
    const skip = Number(el.dataset.heroSkip ?? 0) * 1000;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        animations.forEach((a) => {
          a.currentTime = skip;
          a.play();
        });
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
  });
}

/* ---- 2. WebGL ------------------------------------------------------------ */

interface NavigatorExtras {
  connection?: { saveData?: boolean };
}

function isCapable(): boolean {
  const mq = (q: string) => window.matchMedia(q).matches;
  if (mq('(prefers-reduced-motion: reduce)')) return false;
  if (!mq('(hover: hover) and (pointer: fine)')) return false;
  if (!mq(WIDE)) return false;
  const nav = navigator as Navigator & NavigatorExtras;
  if (nav.connection?.saveData) return false;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
  return typeof window.WebGL2RenderingContext !== 'undefined';
}

function whenIdle(cb: () => void) {
  // After first paint, then when the main thread is free.
  requestAnimationFrame(() =>
    setTimeout(() => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(cb, { timeout: 2000 });
      else setTimeout(cb, 250);
    }, 0),
  );
}

/** Resolves once the CSS badge intro (ending with the triangle landing) is over. */
async function cssIntroDone(hero: HTMLElement) {
  const last = hero.querySelector<SVGElement>('[data-hero-intro-last]');
  if (!last || typeof last.getAnimations !== 'function') return;
  await Promise.all(last.getAnimations().map((a) => a.finished.catch(() => undefined)));
}

function setupWebGL(hero: HTMLElement) {
  const host = hero.querySelector<HTMLElement>('[data-hero-visual]');
  const badge = hero.querySelector<HTMLElement>('[data-hero-badge]');
  if (!host || !badge || !('IntersectionObserver' in window)) return;

  let scene: HeroScene | null = null;
  let loading = false;

  const load = async () => {
    if (scene || loading || !isCapable()) return;
    loading = true;

    const canvas = document.createElement('canvas');
    canvas.className = 'hero__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      depth: true,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!context) {
      loading = false;
      return;
    }

    try {
      const { createHeroScene } = await import('./scene');
      host.appendChild(canvas);
      scene = createHeroScene({ hero, host, badge, canvas, context });
      await cssIntroDone(hero);
      if (!scene) return;
      scene.reveal();
      hero.dataset.gl = 'on';
    } catch (error) {
      console.warn('[hero] WebGL scene unavailable, keeping the SVG badge.', error);
      scene?.dispose();
      scene = null;
      canvas.remove();
      delete hero.dataset.gl;
    } finally {
      loading = false;
    }
  };

  // Only start when the hero is near the viewport.
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        whenIdle(load);
      }
    },
    { rootMargin: '25% 0px' },
  );
  io.observe(hero);

  // Free the GPU when the page is hidden for good (or put in the bfcache).
  window.addEventListener('pagehide', () => {
    scene?.dispose();
    scene = null;
    delete hero.dataset.gl;
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && !scene) whenIdle(load);
  });

  // A desktop window widened past the breakpoint later can still upgrade.
  window.matchMedia(WIDE).addEventListener('change', (event) => {
    if (event.matches && !scene) whenIdle(load);
  });

  // Reduced motion switched on mid-visit: return to the static SVG badge.
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
    if (!event.matches) return;
    scene?.dispose();
    scene = null;
    delete hero.dataset.gl;
  });
}
