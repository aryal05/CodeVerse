// Accumulate movement in one direction so trackpad noise cannot toggle the header.
export function createHeaderScrollState(y = 0) {
  return { y: Math.max(0, y), anchor: Math.max(0, y), direction: 0, hidden: false };
}

export function advanceHeaderScroll(state, scrollY, maxScroll, keepVisible = false) {
  const y = Math.max(0, Math.min(scrollY, Math.max(0, maxScroll)));
  if (keepVisible || y <= 96) return createHeaderScrollState(y);

  const direction = Math.sign(y - state.y);
  if (!direction) return state;
  const anchor = direction === state.direction ? state.anchor : state.y;
  const distance = Math.abs(y - anchor);
  const threshold = direction > 0 ? 24 : 12;
  const hidden = distance >= threshold ? direction > 0 : state.hidden;
  return { y, anchor, direction, hidden };
}
