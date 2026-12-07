// Synthesized WebAudio sounds — no audio files, everything is generated.
// A soft click, a pickup chime, a dialogue tick and a win arpeggio.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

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

function tone(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() { tone(660, 0.07, 'triangle', 0.08); }
export function playPickup() { tone(523, 0.12, 'sine', 0.1); tone(784, 0.18, 'sine', 0.1, 0.09); }
export function playTalk() { tone(440, 0.06, 'square', 0.04); tone(554, 0.06, 'square', 0.04, 0.07); }
export function playOpen() { tone(330, 0.15, 'triangle', 0.09); tone(494, 0.2, 'triangle', 0.09, 0.1); }
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.11, i * 0.13));
}
export function playWrong() { tone(196, 0.14, 'sawtooth', 0.05); }
