export const MODE_HOLD_SECONDS = 42;

export const MODE_NAMES = ['tunnel', 'landscape', 'crystals', 'geometry', 'abstract'];

export function modeIndex(elapsedSeconds, locked, lockedIndex) {
  if (locked) return lockedIndex;
  const span = MODE_HOLD_SECONDS * MODE_NAMES.length;
  let t = elapsedSeconds % span;
  if (t < 0) t += span;
  return Math.floor(t / MODE_HOLD_SECONDS);
}

export function transitionState(sinceChange, fromIndex, toIndex) {
  const cover = sinceChange < 1;
  const sceneIndex = sinceChange >= 0.5 ? toIndex : fromIndex;
  return { cover, sceneIndex };
}
