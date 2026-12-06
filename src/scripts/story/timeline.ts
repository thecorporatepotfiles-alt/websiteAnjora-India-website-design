/**
 * Stage timelines ([data-timeline]) — a level line that draws as you scroll
 * and lights each stage marker saffron as the line reaches it.
 *
 *   ≥ 64em  horizontal: the line draws while the timeline rises through the
 *           middle of the viewport.
 *   < 64em  vertical: the head of the line follows a point ~60% down the
 *           viewport, so it always draws just ahead of what you are reading.
 *
 * Deliberately GSAP-free (it runs on phones too): geometry is measured once
 * (and on resize), each frame only reads scrollY, and the drawn value eases
 * towards the scroll position (a ≈0.6s "scrub"). The loop only runs while the
 * timeline is near the viewport and stops as soon as it settles.
 *
 * Without JavaScript, or with reduced motion, the CSS default is the finished
 * state: the line fully drawn, every marker lit.
 */

const LIT = 'is-lit';
const DESKTOP = '(min-width: 64em)';
const TAU = 0.16; // seconds — smoothing time constant (≈ scrub 0.6)

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

interface Geometry {
  top: number;
  height: number;
  first: number; // document y of the first marker's centre
  last: number; // document y of the last marker's centre
}

function setup(el: HTMLElement) {
  if (el.dataset.tlReady !== undefined) return;

  const stages = Array.from(el.querySelectorAll<HTMLElement>('[data-tl-stage]'));
  const markers = stages.map((s) => s.querySelector<HTMLElement>('[data-tl-marker]'));
  const fills = stages.map((s) => s.querySelector<HTMLElement>('[data-tl-fill]'));
  const n = stages.length;
  if (n < 2) return;

  const desktop = window.matchMedia(DESKTOP);
  let geo: Geometry = { top: 0, height: 1, first: 0, last: 1 };
  let current = 0;
  let raf = 0;
  let last = 0;
  let near = false;

  const measure = () => {
    const y = window.scrollY;
    const rect = el.getBoundingClientRect();
    const centre = (m: HTMLElement | null) => {
      if (!m) return rect.top + y;
      const r = m.getBoundingClientRect();
      return r.top + r.height / 2 + y;
    };
    geo = {
      top: rect.top + y,
      height: rect.height,
      first: centre(markers[0]),
      last: centre(markers[n - 1]),
    };
  };

  const target = () => {
    const vh = window.innerHeight;
    const y = window.scrollY;
    if (desktop.matches) {
      // Draw while the timeline's top travels from 82% to 38% of the viewport.
      const top = geo.top - y;
      const start = vh * 0.82;
      const end = vh * 0.38;
      return clamp((start - top) / (start - end));
    }
    const head = y + vh * 0.62;
    return clamp((head - geo.first) / Math.max(1, geo.last - geo.first));
  };

  const apply = (p: number) => {
    const t = p * (n - 1);
    fills.forEach((f, i) => f?.style.setProperty('--seg', clamp(t - i).toFixed(4)));
    stages.forEach((s, i) => s.classList.toggle(LIT, i === 0 ? p > 0.001 : t >= i - 0.015));
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const goal = target();
    current += (goal - current) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(goal - current) < 0.0006) current = goal;
    apply(current);
    if (current !== goal) raf = requestAnimationFrame(tick);
    else last = 0;
  };

  const request = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  measure();
  el.dataset.tlReady = '';
  // Start from wherever the page already is (reload mid-page, anchor links).
  current = target();
  apply(current);

  window.addEventListener('scroll', () => near && request(), { passive: true });

  let resizeTimer = 0;
  const remeasure = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      request();
    }, 120);
  };
  window.addEventListener('resize', remeasure);
  desktop.addEventListener('change', remeasure);
  // Content above can change height (fonts, accordions): keep geometry true.
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  document.fonts?.ready.then(remeasure).catch(() => {});

  new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      if (near) request();
    },
    { rootMargin: '25% 0px 25% 0px' },
  ).observe(el);
}

export function initTimelines(root: ParentNode = document) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll<HTMLElement>('[data-timeline]').forEach(setup);
}
