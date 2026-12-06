/**
 * Service card pointer effects (fine pointers only).
 *
 *   <article data-svc-card>
 *     <span data-svc-glow></span>   light that follows the pointer
 *   </article>
 *
 * - A subtle 3D tilt toward the pointer: max 5°, damped with rAF, settles back
 *   to rest on leave. Never spins or bounces.
 * - The saffron light is moved with transform only (no repaint of the card).
 * - Off for touch, coarse pointers and prefers-reduced-motion (the light then
 *   stays at its resting position; the CSS hover state still applies).
 * - rAF only runs while a card is moving; nothing runs when idle.
 */

const MAX_TILT = 5; // degrees
const DAMPING = 0.14; // 0–1, share of the remaining distance covered per frame
const PERSPECTIVE = 1100; // px
const GLOW_ANCHOR_X = 0.82; // must match .svc-card__glow inset-inline-start
const GLOW_ANCHOR_Y = 0.14; // must match .svc-card__glow inset-block-start

let scrollGeneration = 0;
let scrollListening = false;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function setupCard(card: HTMLElement, finePointer: MediaQueryList, reducedMotion: MediaQueryList) {
  if (card.dataset.tiltReady) return;
  card.dataset.tiltReady = 'true';

  const glow = card.querySelector<HTMLElement>('[data-svc-glow]');
  // Measure the untransformed wrapper so the tilt never skews the maths.
  const host = card.parentElement ?? card;

  let rect: DOMRect | null = null;
  let measuredAt = -1;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let raf = 0;

  const measure = () => {
    rect = host.getBoundingClientRect();
    measuredAt = scrollGeneration;
  };

  const frame = () => {
    currentX += (targetX - currentX) * DAMPING;
    currentY += (targetY - currentY) * DAMPING;
    const settled = Math.abs(targetX - currentX) < 0.01 && Math.abs(targetY - currentY) < 0.01;
    if (settled) {
      currentX = targetX;
      currentY = targetY;
    }
    card.style.transform =
      currentX === 0 && currentY === 0
        ? ''
        : `perspective(${PERSPECTIVE}px) rotateX(${currentX.toFixed(3)}deg) rotateY(${currentY.toFixed(3)}deg)`;
    raf = settled ? 0 : requestAnimationFrame(frame);
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const track = (event: PointerEvent) => {
    if (!rect || measuredAt !== scrollGeneration) measure();
    const r = rect as DOMRect;
    if (!r.width || !r.height) return;
    const x = clamp01((event.clientX - r.left) / r.width);
    const y = clamp01((event.clientY - r.top) / r.height);
    const motionOk = finePointer.matches && !reducedMotion.matches;

    if (glow && motionOk) {
      glow.style.transform = `translate3d(${((x - GLOW_ANCHOR_X) * r.width).toFixed(1)}px, ${((y - GLOW_ANCHOR_Y) * r.height).toFixed(1)}px, 0)`;
    }

    if (motionOk) {
      // Tilt toward the pointer: the side under the pointer recedes.
      targetY = (x - 0.5) * 2 * MAX_TILT;
      targetX = (0.5 - y) * 2 * MAX_TILT;
      kick();
    }
  };

  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    measure();
    card.classList.add('is-pointer');
    track(event);
  });

  card.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    track(event);
  });

  card.addEventListener('pointerleave', () => {
    rect = null;
    card.classList.remove('is-pointer');
    targetX = 0;
    targetY = 0;
    kick();
  });
}

export function initCardTilt(root: ParentNode = document) {
  const cards = root.querySelectorAll<HTMLElement>('[data-svc-card]');
  if (!cards.length) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!scrollListening) {
    scrollListening = true;
    // Rects go stale when the page scrolls under a resting pointer.
    window.addEventListener('scroll', () => (scrollGeneration += 1), { passive: true });
    window.addEventListener('resize', () => (scrollGeneration += 1), { passive: true });
  }

  cards.forEach((card) => setupCard(card, finePointer, reducedMotion));
}
