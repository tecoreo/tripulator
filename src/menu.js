import GUI from 'lil-gui';
import { DENSITY_MAX, randomize } from './params.js';
import { MODE_NAMES } from './sequence.js';

export function createMenu(params, stage, actions) {
  const gui = new GUI({ container: stage, title: 'Laboratory' });
  const modeFolder = gui.addFolder('Mode');
  for (let i = 0; i < MODE_NAMES.length; i += 1) {
    const index = i;
    modeFolder.add({ go() { actions.jump(index); } }, 'go').name(`${i + 1} ${MODE_NAMES[i]}`);
  }
  gui.add(params, 'locked').name('Lock').onChange((on) => actions.setLocked(on));
  gui.add(params, 'corridor').name('Corridor sub-mode');
  gui.add(params, 'flow', 0, 1, 0.01).name('Flow');
  gui.add(params, 'cameraSpeed', 0, 1, 0.01).name('Camera speed');
  gui.add(params, 'morph', 0, 1, 0.01).name('Morph');
  gui.add(params, 'density', 1, DENSITY_MAX, 1).name('Density');
  gui.add(params, 'seed', 1, 999, 1).name('Seed');
  const colorFolder = gui.addFolder('Color');
  for (let i = 0; i < params.palette.length; i += 1) {
    colorFolder.addColor(params.palette, i).name(`Color ${i + 1}`);
  }
  const opacity = gui.addFolder('Opacity');
  opacity.add(params, 'masterOpacity', 0, 1, 0.01).name('Master');
  opacity.add(params, 'groupOpacity', 0, 1, 0.01).name('Selected group');
  const recordFolder = gui.addFolder('Chromium records WebCodecs. Other browsers use wasm H.264.');
  recordFolder.add(params, 'recordSeconds').name('Record seconds').listen().disable();
  gui.add({
    go() {
      randomize(params);
      refresh();
    },
  }, 'go').name('Randomize');

  const controllers = [];
  const collect = (panel) => {
    panel.controllers.forEach((controller) => controllers.push(controller));
    panel.folders.forEach(collect);
  };
  collect(gui);

  function refresh() {
    for (const controller of controllers) controller.updateDisplay();
  }

  return {
    gui,
    refresh,
    show() { gui.show(); },
    hide() { gui.hide(); },
  };
}
