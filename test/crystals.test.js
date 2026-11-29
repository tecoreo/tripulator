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

function crystalOpacities(mode) {
  return mode.groups
    .filter((group) => group.name.startsWith('crystal'))
    .map((group) => group.material.uniforms.uOpacity.value);
}

test('the crystal scene writes crossfade opacity onto each material', () => {
  const params = createParams();
  const resting = createCrystals();
  resting.update(0, params);
  const atRest = crystalOpacities(resting);
  assert.equal(atRest.filter((opacity) => opacity > 0.02).length, 1);
  assert.ok(Math.abs(atRest[0] - 1) < 1e-9);
  assert.ok(atRest.slice(1).every((opacity) => opacity === 0));

  const blending = createCrystals();
  const rate = 0.15 + params.morph * 0.85;
  blending.update(0.5 / rate, params);
  const mid = crystalOpacities(blending);
  const active = mid.filter((opacity) => opacity > 0.02);
  assert.equal(active.length, 2);
  assert.ok(Math.abs(mid[0] - 0.5) < 1e-6);
  assert.ok(Math.abs(mid[1] - 0.5) < 1e-6);
  assert.ok(mid.slice(2).every((opacity) => opacity === 0));

  const scaled = createCrystals();
  params.masterOpacity = 0.4;
  params.groupOpacity = 0.5;
  params.groupIndex = 0;
  scaled.update(0, params);
  const dimmed = crystalOpacities(scaled);
  assert.ok(Math.abs(dimmed[0] - 0.2) < 1e-6);
  assert.ok(dimmed.slice(1).every((opacity) => opacity === 0));

  const ground = resting.groups.find((group) => group.name === 'horizon');
  assert.ok(ground.material.color.r < 0.08);
  assert.ok(ground.material.color.g < 0.08);
  assert.ok(ground.material.color.b < 0.08);
});
