// audio.js — tiny WebAudio synth for feedback sounds.
// No external audio files: every sound is a few oscillators scheduled
// on the fly. The AudioContext is created lazily on the first user
// gesture so browsers do not block it.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}

// One enveloped tone. `when` is seconds from now.
function tone(frequency, { type = "sine", duration = 0.15, gain = 0.12, when = 0 } = {}) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export const sounds = {
  click() {
    tone(660, { type: "triangle", duration: 0.06, gain: 0.06 });
  },
  keyPress() {
    tone(880, { type: "square", duration: 0.05, gain: 0.04 });
  },
  error() {
    tone(160, { type: "sawtooth", duration: 0.22, gain: 0.08 });
    tone(120, { type: "sawtooth", duration: 0.28, gain: 0.08, when: 0.08 });
  },
  unlock() {
    tone(392, { type: "triangle", duration: 0.12 });
    tone(587, { type: "triangle", duration: 0.18, when: 0.1 });
  },
  pickup() {
    tone(784, { duration: 0.1 });
    tone(1047, { duration: 0.16, when: 0.08 });
  },
  power() {
    tone(220, { type: "triangle", duration: 0.3, gain: 0.08 });
    tone(440, { type: "triangle", duration: 0.3, gain: 0.08, when: 0.12 });
    tone(880, { duration: 0.25, when: 0.24 });
  },
  win() {
    [523, 659, 784, 1047, 1319].forEach((freq, i) =>
      tone(freq, { type: "triangle", duration: 0.35, gain: 0.11, when: i * 0.13 }),
    );
  },
};
