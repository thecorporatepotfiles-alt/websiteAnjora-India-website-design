/**
 * Reveal-on-scroll for elements marked [data-reveal].
 *
 *   <div data-reveal>…</div>                 rise + fade (default)
 *   <div data-reveal="fade">…</div>          fade only
 *   <hr data-reveal="line" />                draws left → right
 *   <ul data-reveal-stagger="80">            children with [data-reveal] get
 *     <li data-reveal>…</li>                 increasing delays (ms)
 *   </ul>
 *
 * Content is only hidden once this script runs (html[data-motion="ready"]),
 * and anything already on screen is revealed immediately, so there is no
 * flash and nothing is lost without JavaScript.
 */

const REVEALED = 'is-revealed';

function applyStagger(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
    const step = Number(group.dataset.revealStagger) || 80;
    group.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
      if (!el.style.getPropertyValue('--reveal-delay')) {
        el.style.setProperty('--reveal-delay', String(i * step));
      }
    });
  });
}

export function initReveal(root: ParentNode = document) {
  const elements = Array.from(root.querySelectorAll<HTMLElement>(`[data-reveal]:not(.${REVEALED})`));
  if (!elements.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add(REVEALED));
    return;
  }

  applyStagger(root);

  // Reveal what is already visible before hiding the rest.
  const vh = window.innerHeight;
  elements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.92 && rect.bottom > 0) el.classList.add(REVEALED);
  });

  document.documentElement.dataset.motion = 'ready';

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(REVEALED);
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );

  elements.filter((el) => !el.classList.contains(REVEALED)).forEach((el) => observer.observe(el));
}
