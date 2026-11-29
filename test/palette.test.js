import test from 'node:test';
import assert from 'node:assert/strict';
import { createParams, randomize } from '../src/params.js';

test('randomize writes new colors into the same palette array', () => {
  const params = createParams();
  const palette = params.palette;
  randomize(params);
  assert.equal(params.palette, palette);
  assert.equal(palette.length, 4);
  for (const color of palette) assert.match(color, /^#[0-9a-f]{6}$/);
});
