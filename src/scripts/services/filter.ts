/**
 * Services category filter.
 *
 *   <div data-svc-filter data-target="grid-id" data-total="11">
 *     <div role="toolbar" data-svc-filter-bar hidden>
 *       <button aria-pressed="true" data-filter="all" …>
 *     </div>
 *     <p aria-live="polite" data-svc-filter-live>…</p>
 *     <p data-svc-filter-intro>…</p>
 *   </div>
 *   <ul id="grid-id"><li data-svc-item data-category="growth">…</li>…</ul>
 *
 * Items marked data-svc-static (the closing tile) always stay visible.
 * Keyboard: Tab enters the toolbar once; Left/Right/Up/Down move between
 * buttons, Home/End jump; Enter/Space toggle (native buttons).
 * Motion: remaining cards glide to their new place (FLIP), new cards rise in.
 * Reduced motion: instant, no movement.
 */

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MOVE_MS = 600;
const ENTER_MS = 560;

const running = new WeakMap<HTMLElement, Animation>();

function announce(count: number, total: number, label: string, filter: string): string {
  if (filter === 'all' || count === total) return `Showing all ${total} services`;
  return `Showing ${count} ${count === 1 ? 'service' : 'services'} in ${label}`;
}

function setup(root: HTMLElement) {
  if (root.dataset.filterReady) return;
  const bar = root.querySelector<HTMLElement>('[data-svc-filter-bar]');
  const grid = root.dataset.target ? document.getElementById(root.dataset.target) : null;
  if (!bar || !grid) return;
  root.dataset.filterReady = 'true';

  const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>('button[data-filter]'));
  const items = Array.from(grid.querySelectorAll<HTMLElement>('[data-svc-item]'));
  const live = root.querySelector<HTMLElement>('[data-svc-filter-live]');
  const intro = root.querySelector<HTMLElement>('[data-svc-filter-intro]');
  const total = Number(root.dataset.total) || items.filter((i) => !i.hasAttribute('data-svc-static')).length;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current = 'all';

  const setRoving = (active: HTMLButtonElement) => {
    buttons.forEach((b) => (b.tabIndex = b === active ? 0 : -1));
  };

  const apply = (filter: string, { animate = true, updateUrl = true } = {}) => {
    const button = buttons.find((b) => b.dataset.filter === filter);
    if (!button) return;
    current = filter;

    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    setRoving(button);

    const motion = animate && !reduced.matches && typeof Element.prototype.animate === 'function';

    // First: where visible items are now (including any glide in progress).
    const before = new Map<HTMLElement, DOMRect>();
    if (motion) items.forEach((item) => !item.hidden && before.set(item, item.getBoundingClientRect()));
    items.forEach((item) => running.get(item)?.cancel());

    // Change the layout.
    let count = 0;
    items.forEach((item) => {
      const isStatic = item.hasAttribute('data-svc-static');
      const show = isStatic || filter === 'all' || item.dataset.category === filter;
      if (show && !isStatic) count += 1;
      if (show && item.hidden) item.classList.add('is-revealed'); // shown from display:none → no reveal transition
      item.hidden = !show;
    });

    if (live) live.textContent = announce(count, total, button.dataset.label ?? '', filter);
    if (intro && button.dataset.intro) intro.textContent = button.dataset.intro;

    if (updateUrl) {
      const url = new URL(window.location.href);
      if (filter === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', filter);
      history.replaceState(history.state, '', url);
    }

    if (!motion) return;

    // Last + Invert + Play.
    let entering = 0;
    items.forEach((item) => {
      if (item.hidden) return;
      const prev = before.get(item);
      if (prev) {
        const now = item.getBoundingClientRect();
        const dx = prev.left - now.left;
        const dy = prev.top - now.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        running.set(
          item,
          item.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
            duration: MOVE_MS,
            easing: EASE,
          }),
        );
      } else {
        running.set(
          item,
          item.animate(
            [
              { opacity: 0, transform: 'translateY(1.25rem)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: ENTER_MS, delay: Math.min(entering, 5) * 50, easing: EASE, fill: 'backwards' },
          ),
        );
        entering += 1;
      }
    });
  };

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const filter = button.dataset.filter ?? 'all';
      if (filter !== current) apply(filter);
    }),
  );

  bar.addEventListener('keydown', (event) => {
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    let next = -1;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % buttons.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index - 1 + buttons.length) % buttons.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = buttons.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setRoving(buttons[next]);
    buttons[next].focus();
  });

  // Reveal the toolbar now that it works.
  bar.hidden = false;

  const requested = new URLSearchParams(window.location.search).get('category');
  if (requested && requested !== 'all' && buttons.some((b) => b.dataset.filter === requested)) {
    apply(requested, { animate: false, updateUrl: false });
  }
}

export function initServiceFilters(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-svc-filter]').forEach(setup);
}
