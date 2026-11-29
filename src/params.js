export function createParams() {
  return {
    flow: 0.5,
    morph: 0.5,
    density: 48,
    masterOpacity: 1,
    groupOpacity: 1,
    groupIndex: 0,
    seed: 1,
    locked: false,
    lockedIndex: 0,
    corridor: false,
    cameraSpeed: 0.5,
    recordSeconds: 0,
    palette: ['#ff2bd6', '#39ff14', '#ff6a00', '#22e1ff'],
  };
}

export function randomize(params) {
  params.flow = Math.random();
  params.morph = Math.random();
  params.density = 8 + Math.floor(Math.random() * 113);
  params.seed = 1 + Math.floor(Math.random() * 999);
  for (let i = 0; i < params.palette.length; i += 1) {
    const n = Math.floor(Math.random() * 0xffffff);
    params.palette[i] = `#${n.toString(16).padStart(6, '0')}`;
  }
}

export const DENSITY_MAX = 256;
