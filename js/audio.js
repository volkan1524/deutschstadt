// DeutschStadt — Stüdyo Almanca TTS (Gemini 3.8 de-DE WAV) + Dinamik Oyun Müziği (Auto-Ducking) + Web Audio SFX

import { BUILDINGS } from './data.js';

let soundEnabled = true;
let musicEnabled = true;
let audioCtx = null;

// Müzik kanalları (kullanıcı audio/city.mp3, audio/quiz.mp3, audio/boost.mp3 ekledikçe otomatik çalar)
const MUSIC_TRACKS = {
  city: './audio/city.mp3',
  quiz: './audio/quiz.mp3',
  boost: './audio/boost.mp3'
};

const audioPool = {};
let bgAudio = null;
let currentTrackKey = null;
let baseMusicVolume = 0.34;
let sfxVolume = 1.0;
let isDucked = false;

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

export function setMusicEnabled(val) {
  musicEnabled = Boolean(val);
  if (!bgAudio) {
    if (musicEnabled && currentTrackKey) playMusicTrack(currentTrackKey);
    return;
  }
  if (musicEnabled) {
    bgAudio.volume = isDucked ? baseMusicVolume * 0.2 : baseMusicVolume;
    bgAudio.play().catch(() => {});
  } else {
    // Sadece durdur — currentTime korunur, başa sarmaz!
    bgAudio.pause();
  }
}

export function isMusicEnabled() {
  return musicEnabled;
}

export function getMusicVolume() {
  return baseMusicVolume;
}

export function setMusicVolume(v) {
  baseMusicVolume = Math.max(0, Math.min(1, Number(v)));
  if (bgAudio) {
    bgAudio.volume = isDucked ? baseMusicVolume * 0.2 : baseMusicVolume;
  }
}

export function getSfxVolume() {
  return sfxVolume;
}

export function setSfxVolume(v) {
  sfxVolume = Math.max(0, Math.min(1, Number(v)));
}

export function playMusicTrack(trackKey = 'city') {
  if (typeof Audio === 'undefined') return;
  const key = MUSIC_TRACKS[trackKey] ? trackKey : 'city';

  if (currentTrackKey === key && bgAudio) {
    bgAudio.volume = isDucked ? baseMusicVolume * 0.2 : baseMusicVolume;
    if (musicEnabled && bgAudio.paused) bgAudio.play().catch(() => {});
    return;
  }

  try {
    if (bgAudio) {
      // Eski parçayı başa sarmadan olduğu saniyede beklet
      bgAudio.pause();
    }
    currentTrackKey = key;
    if (!audioPool[key]) {
      const a = new Audio(MUSIC_TRACKS[key]);
      a.loop = true;
      a.preload = 'auto';
      a.onerror = () => {
        if (key !== 'city') {
          currentTrackKey = null;
          playMusicTrack('city');
        }
      };
      audioPool[key] = a;
    }
    bgAudio = audioPool[key];
    bgAudio.volume = isDucked ? baseMusicVolume * 0.2 : baseMusicVolume;
    if (musicEnabled) {
      bgAudio.play().catch(() => {
        // iOS/tarayıcı ilk kullanıcı dokunuşunu bekliyor
      });
    }
  } catch {
    // sessizce geç
  }
}

export function pauseMusic() {
  if (bgAudio) bgAudio.pause();
}

export function resumeMusic() {
  if (bgAudio && musicEnabled) {
    bgAudio.play().catch(() => {});
  } else if (!bgAudio && musicEnabled) {
    playMusicTrack(currentTrackKey || 'city');
  }
}

function duckMusic(active) {
  isDucked = active;
  if (bgAudio) {
    bgAudio.volume = active ? baseMusicVolume * 0.2 : baseMusicVolume;
  }
}

let cachedGermanVoice = null;
let ttsAudio = null;
const ttsWordLookup = new Map();

function buildTtsLookup() {
  if (ttsWordLookup.size > 0) return;
  ttsWordLookup.set('willkommen in deutschstadt!', 'welcome');
  BUILDINGS.forEach((b) => {
    (b.words || []).forEach((w) => {
      const clean = (w.german || '').replace(/\s*\(.*?\)/g, '').trim().toLowerCase();
      if (!clean) return;
      ttsWordLookup.set(clean, w.id);
      if (w.article) {
        ttsWordLookup.set(`${w.article.toLowerCase()} ${clean}`, w.id);
      }
    });
  });
}

function pickBestGermanVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const deVoices = voices.filter((v) => {
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    return lang === 'de' || lang.startsWith('de-') || name.includes('german') || name.includes('deutsch');
  });
  if (!deVoices.length) return null;

  const scoreVoice = (v) => {
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    let s = 0;
    if (lang === 'de-de') s += 20;
    else if (lang.startsWith('de')) s += 10;
    if (name.includes('natural') || name.includes('neural') || name.includes('online')) s += 18;
    if (name.includes('google deutsch')) s += 16;
    if (name.includes('anna') || name.includes('katja') || name.includes('conrad') || name.includes('amala') || name.includes('helena')) s += 12;
    if (!v.localService) s += 4;
    return s;
  };

  deVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
  cachedGermanVoice = deVoices[0];
  return cachedGermanVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickBestGermanVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    pickBestGermanVoice();
  });
}

export function getActiveGermanVoiceLabel() {
  return 'Stüdyo Almanca TTS (Gemini 3.8 · de-DE)';
}

function speakWithBrowserGermanVoice(clean) {
  const deVoice = cachedGermanVoice || pickBestGermanVoice();
  if (!deVoice || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.voice = deVoice;
    utter.lang = deVoice.lang || 'de-DE';
    utter.rate = 0.9;
    utter.volume = Math.max(0, Math.min(1, sfxVolume));
    utter.onstart = () => duckMusic(true);
    utter.onend = () => duckMusic(false);
    utter.onerror = () => duckMusic(false);
    window.speechSynthesis.speak(utter);
  } catch {
    duckMusic(false);
  }
}

let packIndexPromise = null;
const packBufferPromises = {};
const blobUrlCache = new Map();

function loadPackIndex() {
  if (!packIndexPromise) {
    packIndexPromise = fetch('./audio/packs/index.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  }
  return packIndexPromise;
}

function loadLevelPack(level) {
  if (!packBufferPromises[level]) {
    packBufferPromises[level] = fetch(`./audio/packs/${level}.bin`)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null);
  }
  return packBufferPromises[level];
}

async function resolveWordAudioUrl(wordId, bare) {
  const key = bare ? `${wordId}_bare` : wordId;
  if (blobUrlCache.has(key)) return blobUrlCache.get(key);

  const idx = await loadPackIndex();
  const entry = idx && (idx[key] || idx[wordId]);
  if (entry) {
    const [level, offset, length] = entry;
    const buf = await loadLevelPack(level);
    if (buf) {
      const slice = buf.slice(offset, offset + length);
      const url = URL.createObjectURL(new Blob([slice], { type: 'audio/wav' }));
      blobUrlCache.set(key, url);
      return url;
    }
  }
  return `./audio/${bare ? 'tts_bare' : 'tts'}/${wordId}.wav`;
}

export function preloadLevelPack(level) {
  if (!level) return;
  loadPackIndex();
  loadLevelPack(level);
}

// İlk seviyeyi (A1) sessizce önceden ısıt
if (typeof window !== 'undefined') {
  setTimeout(() => {
    loadPackIndex();
    loadLevelPack('A1');
  }, 1500);
}

export function speakGerman(text, explicitId = null, { bare = false, onState = null } = {}) {
  if (!soundEnabled || sfxVolume <= 0 || !text || typeof window === 'undefined') {
    if (onState) onState('muted');
    return;
  }
  const clean = text.replace(/\s*\(.*?\)/g, '').trim();
  if (!clean) return;

  buildTtsLookup();
  const wordId = explicitId || ttsWordLookup.get(clean.toLowerCase()) || null;

  if (wordId) {
    const cacheKey = bare ? `${wordId}_bare` : wordId;
    const playUrl = (url) => {
      try {
        if (!ttsAudio) ttsAudio = new Audio();
        ttsAudio.pause();
        ttsAudio.src = url;
        ttsAudio.currentTime = 0;
        ttsAudio.volume = Math.max(0, Math.min(1, sfxVolume));
        duckMusic(true);
        if (onState) onState('playing');
        ttsAudio.onended = () => {
          duckMusic(false);
          if (onState) onState('done');
        };
        ttsAudio.onerror = () => {
          duckMusic(false);
          if (onState) onState('error');
          speakWithBrowserGermanVoice(clean);
        };
        ttsAudio.play().catch(() => {
          duckMusic(false);
          if (onState) onState('blocked');
        });
      } catch {
        duckMusic(false);
        if (onState) onState('error');
      }
    };

    // Zaten önbellekteyse SENKRON (0ms) çal — iOS Safari gesture kilidine asla takılmaz!
    if (blobUrlCache.has(cacheKey)) {
      playUrl(blobUrlCache.get(cacheKey));
      return;
    }

    if (onState) onState('loading');
    resolveWordAudioUrl(wordId, bare).then((url) => playUrl(url));
    return;
  }

  speakWithBrowserGermanVoice(clean);
}

function playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
  const ctx = ensureCtx();
  if (!ctx || sfxVolume <= 0) return;
  try {
    const scaledGain = Math.max(0.001, gainVal * sfxVolume);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(scaledGain, ctx.currentTime + delay);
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
