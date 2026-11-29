import test from 'node:test';
import assert from 'node:assert/strict';
import { createLandscape, HORIZON_FOG, horizonColor } from '../src/modes/landscape.js';
import { createParams } from '../src/params.js';

test('terrain color uses height and slope, and the clear color is the far fog', () => {
  const mode = createLandscape();
  const terrain = mode.scene.children[0];
  assert.match(terrain.material.vertexShader, /vSlope/);
  assert.match(terrain.material.fragmentShader, /vHeight/);
  assert.match(terrain.material.fragmentShader, /vSlope/);
  assert.match(terrain.material.fragmentShader, /uPalette\[0\] \* uFogScale/);
  const params = createParams();
  params.palette[0] = '#ff0000';
  mode.update(0, params);
  assert.equal(terrain.material.uniforms.uFogScale.value, HORIZON_FOG);
  const expected = horizonColor([1, 0, 0]);
  assert.ok(Math.abs(mode.scene.background.r - expected[0]) < 1e-6);
  assert.ok(Math.abs(mode.scene.background.g - expected[1]) < 1e-6);
  assert.ok(Math.abs(mode.scene.background.b - expected[2]) < 1e-6);
  assert.equal(mode.scene.children.some((child) => child.geometry?.type === 'SphereGeometry'), false);
});
