import * as THREE from 'three';
import { createParams } from './params.js';
import { MODE_HOLD_SECONDS, MODE_NAMES, modeIndex, transitionState } from './sequence.js';
import { createMenu } from './menu.js';
import { createFlight } from './flight.js';
import { createTunnel } from './modes/tunnel.js';
import { createAbstract } from './modes/abstract.js';
import { createLandscape } from './modes/landscape.js';
import { createCrystals } from './modes/crystals.js';
import { createGeometry } from './modes/geometry.js';

const params = createParams();
const stage = document.getElementById('stage');
const canvas = document.createElement('canvas');
stage.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true,
  alpha: false,
});
renderer.setPixelRatio(1);
renderer.setSize(1920, 1080, false);
renderer.setClearColor(0x000000, 1);
renderer.autoClear = true;

const persp = new THREE.PerspectiveCamera(70, 1920 / 1080, 0.1, 800);
persp.position.set(0, 18, 28);
persp.lookAt(0, 6, -16);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const modes = {
  tunnel: createTunnel(),
  landscape: createLandscape(),
  crystals: createCrystals(),
  geometry: createGeometry(),
  abstract: createAbstract(),
};

const flight = createFlight(persp, canvas);
let elapsed = 0;
let since = 10;
let fromIndex = 0;
let toIndex = 0;
let idle = 0;
let idleLatched = false;
let menuOpen = true;
let recording = false;
let recordBusy = false;

const menu = createMenu(params, stage, {
  jump: jumpTo,
  setLocked(on) {
    params.locked = on;
    if (on) params.lockedIndex = shownIndex();
    menu.refresh();
  },
});

function shownIndex() {
  return transitionState(since, fromIndex, toIndex).sceneIndex;
}

function jumpTo(index) {
  fromIndex = shownIndex();
  toIndex = index;
  since = 0;
  params.lockedIndex = index;
  elapsed = index * MODE_HOLD_SECONDS;
  menu.refresh();
}

function applyOpacity(mode) {
  const count = mode.groups.length;
  mode.groups.forEach((group, index) => {
    const selected = index === ((params.groupIndex % count) + count) % count;
    const factor = params.masterOpacity * (selected ? params.groupOpacity : 1);
    const fade = group.material.userData?.fade ?? 1;
    const value = factor * fade;
    if (group.uniform && group.material.uniforms?.[group.uniform]) {
      group.material.uniforms[group.uniform].value = value;
    }
    group.material.opacity = value;
    group.material.transparent = value < 0.999;
  });
}

function updateWorld(dt) {
  elapsed += dt;
  since += dt;
  idle += dt;
  // Closed menu still retries fullscreen once per idle stretch. Not while recording.
  if (!recording && idle > 4 && !idleLatched) {
    idleLatched = true;
    menuOpen = false;
    menu.hide();
    tryFullscreen();
  }
  if (params.locked) {
    if (since >= 1 && toIndex !== params.lockedIndex) {
      fromIndex = toIndex;
      toIndex = params.lockedIndex;
      since = 0;
    }
  } else if (since >= 1) {
    const idx = modeIndex(elapsed, false, params.lockedIndex);
    if (idx !== toIndex) {
      fromIndex = toIndex;
      toIndex = idx;
      since = 0;
    }
  }
  flight.update(dt, params.cameraSpeed);
  const view = transitionState(since, fromIndex, toIndex);
  const name = MODE_NAMES[view.sceneIndex];
  modes[name].update(dt, params);
  if (view.cover && name !== 'abstract') modes.abstract.update(dt, params);
  applyOpacity(modes[name]);
  if (view.cover) applyOpacity(modes.abstract);
}

function renderFrame() {
  const view = transitionState(since, fromIndex, toIndex);
  const name = MODE_NAMES[view.sceneIndex];
  const mode = modes[name];
  renderer.autoClear = true;
  renderer.render(mode.scene, mode.ortho ? ortho : persp);
  if (view.cover && name !== 'abstract') {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(modes.abstract.scene, ortho);
    renderer.autoClear = true;
  }
}

function tryFullscreen() {
  if (document.fullscreenElement) return;
  const request = stage.requestFullscreen?.bind(stage);
  if (request) request().catch(() => {});
}

function poke() {
  idle = 0;
  idleLatched = false;
}

const clock = new THREE.Clock();
let liveId = 0;

function live() {
  if (recording) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  updateWorld(dt);
  renderFrame();
  liveId = requestAnimationFrame(live);
}

async function toggleRecord() {
  // Cleared only while encoding so R can stop. Raised again before return so
  // a second R during the in-flight step cannot start another recorder.
  if (recordBusy) return;
  if (recording) {
    recording = false;
    recordBusy = true;
    return;
  }
  recordBusy = true;
  recording = true;
  cancelAnimationFrame(liveId);
  try {
    const record = await import('./record.js');
    const recorder = await record.createRecorder(renderer.getContext());
    await recorder.start({ initOnly: true });
    recordBusy = false;
    try {
      await record.runRecordLoop({
        isRecording: () => recording,
        render: renderFrame,
        step: () => recorder.step(),
        advance(dt) {
          updateWorld(dt);
          params.recordSeconds = recorder.time || 0;
          stage.dataset.recordSeconds = String(recorder.time || 0);
        },
      });
    } finally {
      recordBusy = true;
      await recorder.stop();
    }
  } catch (error) {
    console.error(error);
  } finally {
    recording = false;
    recordBusy = false;
    params.recordSeconds = 0;
    clock.getDelta();
    liveId = requestAnimationFrame(live);
  }
}

window.addEventListener('keydown', (event) => {
  // FlyControls climbs on KeyR in the bubble phase. Stop repeats too, before the record toggle.
  if (event.code === 'KeyR') event.stopImmediatePropagation();
  poke();
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  tryFullscreen();
  if (event.code === 'KeyR') {
    if (!event.repeat) toggleRecord();
    return;
  }
  if (event.repeat) return;
  if (event.code === 'KeyM') {
    menuOpen = !menuOpen;
    if (menuOpen) menu.show();
    else menu.hide();
  } else if (event.code === 'KeyL') {
    params.locked = !params.locked;
    if (params.locked) params.lockedIndex = shownIndex();
    menu.refresh();
  } else if (event.code === 'BracketLeft') {
    params.masterOpacity = Math.max(0, params.masterOpacity - 0.05);
    menu.refresh();
  } else if (event.code === 'BracketRight') {
    params.masterOpacity = Math.min(1, params.masterOpacity + 0.05);
    menu.refresh();
  } else if (event.code === 'Tab') {
    event.preventDefault();
    const count = modes[MODE_NAMES[shownIndex()]].groups.length;
    if (count === 0) return; // % 0 is NaN and would stick on groupIndex
    params.groupIndex = (params.groupIndex + 1) % count;
    menu.refresh();
  } else {
    const digit = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4 }[event.code];
    if (digit !== undefined) jumpTo(digit);
  }
}, true);

window.addEventListener('keyup', (event) => {
  if (event.code === 'KeyR') event.stopImmediatePropagation();
  poke();
}, true);
stage.addEventListener('pointerdown', () => {
  poke();
  tryFullscreen();
});
stage.addEventListener('pointermove', poke);

liveId = requestAnimationFrame(live);
