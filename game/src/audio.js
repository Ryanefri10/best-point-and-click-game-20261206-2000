// Synthesised sound effects (WebAudio, no audio files). The context is
// created lazily on the first user gesture, so a headless screenshot run
// stays silent, and M toggles mute.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() {
    tone(660, 0.07, 'triangle', 0.08);
  },
  step() {
    tone(190, 0.05, 'sine', 0.03);
  },
  pickup() {
    tone(523, 0.1, 'sine', 0.1);
    tone(784, 0.16, 'sine', 0.1, 0.09);
  },
  unlock() {
    tone(220, 0.12, 'square', 0.06);
    tone(330, 0.14, 'square', 0.06, 0.1);
  },
  clunk() {
    tone(140, 0.14, 'square', 0.08, 0, 90);
  },
  squawk() {
    tone(1150, 0.09, 'sawtooth', 0.05, 0, 700);
    tone(1250, 0.09, 'sawtooth', 0.05, 0.11, 800);
  },
  light() {
    tone(392, 0.12, 'sine', 0.1);
    tone(523, 0.12, 'sine', 0.1, 0.1);
    tone(659, 0.2, 'sine', 0.1, 0.2);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, i * 0.13));
    tone(1319, 0.5, 'sine', 0.08, 0.55);
  },
  wrong() {
    tone(220, 0.12, 'sine', 0.06, 0, 160);
  },
};
