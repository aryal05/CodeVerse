import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceHeaderScroll, createHeaderScrollState } from '../src/lib/header-scroll.mjs';

const move = (state, y, focused = false) => advanceHeaderScroll(state, y, 2000, focused);

test('header stays visible at the top and hides after deliberate downward travel', () => {
  let state = move(createHeaderScrollState(), 90);
  assert.equal(state.hidden, false);
  state = move(state, 110);
  assert.equal(state.hidden, false);
  state = move(state, 116);
  assert.equal(state.hidden, true);
});

test('small direction changes do not flicker; upward travel reveals promptly', () => {
  let state = move(createHeaderScrollState(200), 240);
  for (const y of [239, 241, 238, 240]) state = move(state, y);
  assert.equal(state.hidden, true);
  state = move(state, 228);
  assert.equal(state.hidden, false);
  state = move(state, 230);
  assert.equal(state.hidden, false);
});

test('small continuous deltas accumulate instead of being discarded', () => {
  let state = createHeaderScrollState(200);
  for (let y = 201; y <= 224; y++) state = move(state, y);
  assert.equal(state.hidden, true);
  for (let y = 223; y >= 212; y--) state = move(state, y);
  assert.equal(state.hidden, false);
});

test('rubber-band overscroll cannot produce a false direction change', () => {
  let state = move(createHeaderScrollState(1900), 2100);
  assert.equal(state.y, 2000);
  assert.equal(move(state, 2000).hidden, true);
  state = move(state, -40);
  assert.equal(state.y, 0);
  assert.equal(state.hidden, false);
});

test('focused navigation and new page state keep the header accessible', () => {
  let state = move(createHeaderScrollState(200), 250);
  assert.equal(state.hidden, true);
  state = move(state, 280, true);
  assert.equal(state.hidden, false);
  assert.equal(move(state, 300, true).hidden, false);
  assert.equal(createHeaderScrollState(900).hidden, false);
});
