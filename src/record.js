export const FRAME_RATE = 60;
export const BITRATE = 16_000_000;

export async function runRecordLoop({ isRecording, render, step, advance, onPhase }) {
  while (isRecording()) {
    onPhase?.('render');
    render();
    onPhase?.('step');
    await step();
    onPhase?.('advance');
    advance(1 / FRAME_RATE);
  }
}

export async function createRecorder(gl) {
  const { Recorder, Encoders } = await import('canvas-record');
  const hasWebCodecs = typeof VideoEncoder === 'function';
  const encoder = hasWebCodecs
    ? new Encoders.WebCodecsEncoder()
    : new Encoders.H264MP4Encoder();
  return new Recorder(gl, {
    name: 'tripulator',
    duration: Infinity,
    frameRate: FRAME_RATE,
    extension: 'mp4',
    target: 'in-browser',
    download: true,
    encoder,
    // WebCodecs reads bitrate. The wasm encoder reads kbps, not bitrate.
    encoderOptions: hasWebCodecs
      ? { bitrate: BITRATE, bitrateMode: 'variable' }
      : { kbps: BITRATE / 1000 },
  });
}
