let tooltip;
let active;

function hide(target) {
  if (target && target !== active) return;
  if (tooltip) tooltip.hidden = true;
  active = null;
}

function show(target, text) {
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.className = 'chart-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    // The same information is already available in each mark's text or accessible name.
    tooltip.setAttribute('aria-hidden', 'true');
    document.body.append(tooltip);
    window.addEventListener('scroll', place, { capture: true, passive: true });
    window.addEventListener('resize', place);
    document.addEventListener('input', () => hide());
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') hide();
    });
  }
  active = target;
  tooltip.textContent = text;
  tooltip.hidden = false;
  place();
}

function place() {
  if (!active) return;
  const anchor = active.getBoundingClientRect();
  if (!active.isConnected || anchor.bottom < 0 || anchor.top > window.innerHeight) {
    hide();
    return;
  }
  const tip = tooltip.getBoundingClientRect();
  const left = Math.max(8, Math.min(window.innerWidth - tip.width - 8, anchor.left + (anchor.width - tip.width) / 2));
  const desiredTop = anchor.top - tip.height - 8 >= 8 ? anchor.top - tip.height - 8 : anchor.bottom + 8;
  const top = Math.max(8, Math.min(window.innerHeight - tip.height - 8, desiredTop));
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

export function tooltipFor(target, text) {
  target.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') show(target, text);
  });
  target.addEventListener('pointerleave', () => {
    if (document.activeElement !== target) hide(target);
  });
  target.addEventListener('focus', () => show(target, text));
  target.addEventListener('blur', () => hide(target));
}

export function chartKeyboard(plot) {
  const marks = Array.from(plot.children);
  if (!marks.length) return;
  marks.forEach((mark, index) => { mark.tabIndex = index === 0 ? 0 : -1; });
  plot.setAttribute('aria-label', 'Use arrow keys to inspect chart values');
  plot.addEventListener('keydown', event => {
    const current = marks.indexOf(document.activeElement);
    if (current === -1) return;
    const moves = { ArrowLeft: current - 1, ArrowUp: current - 1, ArrowRight: current + 1,
      ArrowDown: current + 1, Home: 0, End: marks.length - 1 };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const next = marks[Math.min(marks.length - 1, Math.max(0, moves[event.key]))];
    marks[current].tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });
}
