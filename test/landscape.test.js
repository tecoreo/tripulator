import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLandscape, HORIZON_FOG, horizonColor, linearToSRGB } from '../src/modes/landscape.js';
import { createParams } from '../src/params.js';

test('terrain color uses height and slope, and the clear color is the far fog', () => {
  const mode = createLandscape();
  const terrain = mode.scene.children.find((child) => child.geometry?.type === 'PlaneGeometry');
  const sky = mode.scene.children.find((child) => child.renderOrder === -1);
  assert.match(terrain.material.vertexShader, /vSlope/);
  assert.match(terrain.material.fragmentShader, /vHeight/);
  assert.match(terrain.material.fragmentShader, /vSlope/);
  assert.match(terrain.material.fragmentShader, /uPalette\[0\] \* uFogScale/);
  assert.match(terrain.material.fragmentShader, /sRGBTransferOETF\(col\)/);
  assert.ok(sky);
  assert.equal(sky.material.depthTest, false);
  assert.match(sky.material.fragmentShader, /sRGBTransferOETF\(uPalette\[0\] \* uFogScale\)/);
  assert.match(terrain.material.fragmentShader, /sRGBTransferOETF\(uPalette\[0\] \* uFogScale\)/);
  assert.match(terrain.material.fragmentShader, /mix\(sRGBTransferOETF\(col\), encodedFog, fog\)/);
  const threeTransfer = readFileSync(new URL('../node_modules/three/src/math/ColorManagement.js', import.meta.url), 'utf8');
  const linearToSrgb = threeTransfer.slice(threeTransfer.indexOf('export function LinearToSRGB'), threeTransfer.indexOf('export function LinearToSRGB') + 220);
  for (const token of ['0.0031308', '12.92', '0.41666', '1.055']) {
    assert.match(linearToSrgb, new RegExp(token.replace('.', '\\.')));
    assert.match(terrain.material.fragmentShader, new RegExp(token.replace('.', '\\.')));
  }
  assert.ok(Math.abs(linearToSRGB(0.25) - (1.055 * Math.pow(0.25, 0.41666) - 0.055)) < 1e-12);
  const params = createParams();
  params.palette[0] = '#ff0000';
  mode.update(0, params);
  assert.equal(terrain.material.uniforms.uFogScale.value, HORIZON_FOG);
  const expected = horizonColor([1, 0, 0]);
  assert.ok(Math.abs(mode.scene.background.r - expected[0]) < 1e-6);
  assert.ok(Math.abs(mode.scene.background.g - expected[1]) < 1e-6);
  assert.ok(Math.abs(mode.scene.background.b - expected[2]) < 1e-6);
});
