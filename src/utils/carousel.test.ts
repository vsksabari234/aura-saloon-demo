import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSlideNumber,
  getCircularOffset,
  resolveDragAction,
  wrapIndex,
} from './carousel';

test('wrapIndex handles positive and negative indices circularly', () => {
  assert.equal(wrapIndex(0, 6), 0);
  assert.equal(wrapIndex(-1, 6), 5);
  assert.equal(wrapIndex(6, 6), 0);
  assert.equal(wrapIndex(8, 6), 2);
});

test('getCircularOffset returns shortest signed distance for 6-item carousel', () => {
  assert.equal(getCircularOffset(0, 0, 6), 0);
  assert.equal(getCircularOffset(1, 0, 6), 1);
  assert.equal(getCircularOffset(5, 0, 6), -1);
  assert.equal(getCircularOffset(4, 0, 6), -2);
  assert.equal(getCircularOffset(0, 5, 6), 1);
  assert.equal(getCircularOffset(5, 0, 6), -1);
});

test('resolveDragAction triggers next/prev only past threshold', () => {
  assert.equal(resolveDragAction(0), null);
  assert.equal(resolveDragAction(-30), null);
  assert.equal(resolveDragAction(30), null);
  assert.equal(resolveDragAction(-80), 'next');
  assert.equal(resolveDragAction(80), 'prev');
});

test('formatSlideNumber pads single-digit indices', () => {
  assert.equal(formatSlideNumber(0), '01');
  assert.equal(formatSlideNumber(5), '06');
  assert.equal(formatSlideNumber(9), '10');
});
