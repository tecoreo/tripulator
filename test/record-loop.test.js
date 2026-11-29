import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runRecordLoop, BITRATE, FRAME_RATE } from '../src/record.js';

test('record loop renders, steps, then advances at 1/60 without an animation frame', async () => {
  const order = [];
  let frames = 0;
  await runRecordLoop({
    isRecording: () => frames < 3,
    render() { order.push('render'); },
    async step() { order.push('step'); },
    advance(dt) {
      order.push(['advance', dt]);
      frames += 1;
    },
  });
  assert.deepEqual(order, [
    'render', 'step', ['advance', 1 / 60],
    'render', 'step', ['advance', 1 / 60],
    'render', 'step', ['advance', 1 / 60],
  ]);
  assert.equal(FRAME_RATE, 60);
  assert.equal(BITRATE, 16_000_000);
});

test('shipped record path matches the encoder contract', () => {
  const record = readFileSync(new URL('../src/record.js', import.meta.url), 'utf8');
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const menu = readFileSync(new URL('../src/menu.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(record.includes('requestAnimationFrame'), false);
  assert.equal(record.includes('FFmpegEncoder'), false);
  assert.equal(record.includes('muxerOptions'), false);
  assert.equal(record.includes('fastStart'), false);
  assert.equal(record.includes('WebCodecsEncoder'), true);
  assert.equal(record.includes('H264MP4Encoder'), true);
  assert.match(record, /kbps:\s*BITRATE\s*\/\s*1000/);
  assert.match(record, /bitrate:\s*BITRATE/);
  assert.match(menu, /title:\s*'Laboratory'/);
  assert.match(menu, /Chromium records WebCodecs\. Other browsers use wasm H\.264\./);
  assert.match(menu, /\.listen\(\)\.disable\(\)/);
  assert.match(main, /initOnly:\s*true/);
  assert.match(main, /cancelAnimationFrame\(liveId\)/);
  assert.match(main, /preserveDrawingBuffer:\s*true/);
  assert.match(main, /antialias:\s*true/);
  assert.match(main, /setPixelRatio\(1\)/);
  assert.match(main, /setSize\(1920,\s*1080/);
  assert.equal(main.includes('EffectComposer'), false);
  assert.equal(pkg.dependencies['canvas-record'], '6.0.1');
});
