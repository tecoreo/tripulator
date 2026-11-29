import test from 'node:test';
import assert from 'node:assert/strict';
import { crystalFades, createCrystals } from '../src/modes/crystals.js';
import { createParams } from '../src/params.js';

test('crystal fades crossfade one solid into the next', () => {
  const atStart = crystalFades(0, 7);
  assert.equal(atStart[0], 1);
  assert.equal(atStart.filter((fade) => fade > 0.02).length, 1);
  const mid = crystalFades(1.5, 7);
  assert.ok(Math.abs(mid[1] - 0.5) < 1e-9);
  assert.ok(Math.abs(mid[2] - 0.5) < 1e-9);
  assert.equal(mid.filter((fade) => fade === 0).length, 5);
});

test('the crystal scene uses that crossfade on a dark ground', () => {
  const mode = createCrystals();
  const params = createParams();
  mode.update(0, params);
  const solids = mode.groups.filter((group) => group.name.startsWith('crystal'));
  const visible = solids.filter((group) => group.material.userData.fade > 0.02);
  assert.equal(visible.length, 1);
  assert.equal(visible[0].material.userData.fade, 1);
  const ground = mode.groups.find((group) => group.name === 'horizon');
  assert.ok(ground.material.color.r < 0.08);
  assert.ok(ground.material.color.g < 0.08);
  assert.ok(ground.material.color.b < 0.08);
  mode.update(0.4, params);
  assert.ok(ground.material.color.r < 0.08);
});
