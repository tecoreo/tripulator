import test from 'node:test';
import assert from 'node:assert/strict';
import { MODE_NAMES, modeIndex, transitionState } from '../src/sequence.js';

const times = [0, 42, 84, 126, 168, 210];
const names = ['tunnel', 'landscape', 'crystals', 'geometry', 'abstract', 'tunnel'];

test('unlocked modeIndex follows the 42 second cycle', () => {
  times.forEach((elapsed, i) => {
    const index = modeIndex(elapsed, false, 3);
    assert.equal(index, i % MODE_NAMES.length);
    assert.equal(MODE_NAMES[index], names[i]);
  });
});

test('locked modeIndex stays on the locked index', () => {
  for (const elapsed of times) {
    assert.equal(modeIndex(elapsed, true, 3), 3);
    assert.equal(MODE_NAMES[modeIndex(elapsed, true, 3)], 'geometry');
  }
});

test('abstract cover lasts until 1 second and the scene swaps at 0.5', () => {
  const fromIndex = 0;
  const toIndex = 4;
  const before = transitionState(0, fromIndex, toIndex);
  assert.equal(before.cover, true);
  assert.equal(before.sceneIndex, fromIndex);
  const mid = transitionState(0.49, fromIndex, toIndex);
  assert.equal(mid.cover, true);
  assert.equal(mid.sceneIndex, fromIndex);
  const swap = transitionState(0.5, fromIndex, toIndex);
  assert.equal(swap.cover, true);
  assert.equal(swap.sceneIndex, toIndex);
  const late = transitionState(0.99, fromIndex, toIndex);
  assert.equal(late.cover, true);
  assert.equal(late.sceneIndex, toIndex);
  const done = transitionState(1, fromIndex, toIndex);
  assert.equal(done.cover, false);
  assert.equal(done.sceneIndex, toIndex);
});
