// DeutschStadt — Almanca TTS (de-DE) + Web Audio Efekt Motoru

let soundEnabled = true;
let audioCtx = null;

function ensureCtx() {
  if (!soundEnabled) return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function setSoundEnabled(val) {
  soundEnabled = Boolean(val);
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function speakGerman(text) {
  if (!soundEnabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'de-DE';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const deVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
    if (deVoice) utter.voice = deVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Sessizce geç (tarayıcı izin vermezse oyunu durdurma)
  }
}

function playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // ignore
  }
}

export const SFX = {
  correct() {
    playTone(587.33, 0.1, 'triangle', 0.09, 0);
    playTone(880, 0.16, 'triangle', 0.09, 0.08);
  },
  wrong() {
    playTone(220, 0.14, 'sawtooth', 0.06, 0);
    playTone(175, 0.18, 'sawtooth', 0.06, 0.1);
  },
  coin() {
    playTone(1046.5, 0.07, 'sine', 0.05, 0);
    playTone(1318.5, 0.11, 'sine', 0.05, 0.05);
  },
  build() {
    playTone(261.63, 0.1, 'triangle', 0.1, 0);
    playTone(329.63, 0.1, 'triangle', 0.1, 0.07);
    playTone(392.0, 0.18, 'triangle', 0.1, 0.14);
  },
  boost() {
    playTone(523.25, 0.1, 'triangle', 0.1, 0);
    playTone(659.25, 0.1, 'triangle', 0.1, 0.08);
    playTone(783.99, 0.1, 'triangle', 0.1, 0.16);
    playTone(1046.5, 0.24, 'triangle', 0.1, 0.24);
  }
};
