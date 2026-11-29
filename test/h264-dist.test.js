import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('the built h264 chunk is the browser bundle', () => {
  const config = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.match(config, /h264-mp4-encoder\.web\.js/);
  const files = readdirSync(new URL('../dist/assets/', import.meta.url));
  const chunks = files.filter((name) => name.includes('h264'));
  assert.ok(chunks.length > 0);
  assert.ok(chunks.every((name) => name.includes('h264-mp4-encoder.web')));
  const text = chunks.map((name) => readFileSync(new URL(`../dist/assets/${name}`, import.meta.url), 'utf8')).join('\n');
  assert.match(text, /createH264MP4Encoder/);
  assert.match(text, /export\{HME as default\}/);
  assert.equal(text.includes('require("fs")'), false);
  assert.equal(text.includes('require("crypto")'), false);
  assert.equal(text.includes('__vite-browser-external'), false);
  assert.equal(files.some((name) => name.includes('vite-browser-external')), false);
  assert.equal(files.some((name) => name.includes('h264-mp4-encoder.node')), false);
});
