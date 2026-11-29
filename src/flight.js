import { FlyControls } from 'three/addons/controls/FlyControls.js';

export function createFlight(camera, dom) {
  const controls = new FlyControls(camera, dom);
  controls.dragToLook = true;
  controls.autoForward = false;
  controls.movementSpeed = 28;
  controls.rollSpeed = 0.15;
  return {
    controls,
    update(dt, speed01) {
      controls.movementSpeed = 8 + speed01 * 48;
      controls.update(dt);
    },
  };
}
