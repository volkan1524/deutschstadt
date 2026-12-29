// DeutschStadt — das Rätselhaus (Seviye Uyumlu Adam Asmaca + Yanlış Harfte Azalan Kademeli Ödül)

import { BUILDINGS, LEVEL_ORDER } from './data.js';
import { SFX, speakGerman } from './audio.js';
import { getEtymologyExplanation, getVerbForms } from './etymology.js';

const GERMAN_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G',
  'H', 'I', 'J', 'K', 'L', 'M', 'N',
  'O', 'P', 'Q', 'R', 'S', 'T', 'U',
  'V', 'W', 'X', 'Y', 'Z', 'Ä', 'Ö',
  'Ü', 'ß'
];

export function renderHangmanGame({ container, store, onClose, onFloating }) {
  // Oyuncunun mevcut dil seviyesine göre (ağırlıklı kendi seviyesi, az miktarda 1 alt seviye) kelime havuzu oluştur!
  const playerLevelIdx = store.getCurrentLevelIndex();
  const playerLevel = LEVEL_ORDER[playerLevelIdx];

  const exactLevelPool = [];
  const lowerLevelPool = [];

  BUILDINGS.forEach((def) => {
    if (!def.words || !def.words.length) return;
    const bIdx = LEVEL_ORDER.indexOf(def.level);
    def.words.forEach((w) => {
      if (w.german.length <= 22 && !w.german.includes('...') && !w.german.includes('(')) {
        const entry = { ...w, buildingName: `${def.article} ${def.name}`, level: def.level };
        if (bIdx === playerLevelIdx) exactLevelPool.push(entry);
        else if (bIdx === playerLevelIdx - 1) lowerLevelPool.push(entry);
      }
    });
  });

  const pool = exactLevelPool.length
    ? (lowerLevelPool.length && Math.random() < 0.25 ? lowerLevelPool : exactLevelPool)
    : lowerLevelPool;

  if (!pool.length) {
    container.innerHTML = `<div class="card">Bu seviye için kelime bulunamadı.</div>`;
    return;
  }

  // Zayıf kelimelere öncelik ver
  const weakFirst = pool.filter((w) => (store.state.wordStats[w.id]?.weakScore || 0) > 0);
  const word = weakFirst.length && Math.random() < 0.6
    ? weakFirst[Math.floor(Math.random() * weakFirst.length)]
    : pool[Math.floor(Math.random() * pool.length)];

  const targetUpper = word.german.toLocaleUpperCase('de-DE');
  const guessed = new Set();
  const maxWrong = 6;
  let wrongCount = 0;
  let done = false;
  let winResult = null;

  function normalizeChar(ch) {
    return ch === 'ß' ? 'ß' : ch.toLocaleUpperCase('de-DE');
  }

  function isLetter(ch) {
    return GERMAN_LETTERS.includes(normalizeChar(ch));
  }

  function isSolved() {
    return [...targetUpper].every((ch) => !isLetter(ch) || guessed.has(normalizeChar(ch)));
  }

  function drawGallowsSVG(wrong) {
    return `
      <svg viewBox="0 0 180 110" style="width:145px; height:92px; margin:0 auto; display:block;">
        <line x1="20" y1="100" x2="110" y2="100" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
        <line x1="45" y1="100" x2="45" y2="10" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
        <line x1="45" y1="10" x2="115" y2="10" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
        <line x1="115" y1="10" x2="115" y2="24" stroke="#94a3b8" stroke-width="3"/>
        ${wrong >= 1 ? '<circle cx="115" cy="35" r="10.5" fill="none" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 2 ? '<line x1="115" y1="45" x2="115" y2="72" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 3 ? '<line x1="115" y1="51" x2="98" y2="63" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 4 ? '<line x1="115" y1="51" x2="132" y2="63" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 5 ? '<line x1="115" y1="72" x2="101" y2="90" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 6 ? '<line x1="115" y1="72" x2="129" y2="90" stroke="#ef4444" stroke-width="3"/>' : ''}
      </svg>
    `;
  }

  function render() {
    const solved = isSolved();
    const failed = wrongCount >= maxWrong;
    done = solved || failed;

    const liveTier = failed
      ? { reward: 0, pct: 0, boostSec: 0, label: 'Kaybettin' }
      : store.getHangmanTier(wrongCount);
    const etym = getEtymologyExplanation(word, playerLevel);
    const verbForms = getVerbForms(word);

    const slotsHtml = [...word.german].map((ch) => {
      if (ch === ' ') return '<span class="hm-slot space"></span>';
      if (!isLetter(ch)) return `<span class="hm-slot">${ch}</span>`;
      const show = done || guessed.has(normalizeChar(ch));
      return `<span class="hm-slot">${show ? ch : ''}</span>`;
    }).join('');

    container.innerHTML = `
      <div class="row" style="font-size:12px; color:var(--muted);">
        <span>Seviye: <strong style="color:var(--primary);">${word.level}</strong> · ${word.buildingName}</span>
        <span>Kalan Hak: <strong style="color:${wrongCount >= 4 ? 'var(--danger)' : 'var(--gold)'};">${maxWrong - wrongCount}/${maxWrong}</strong></span>
      </div>

      <!-- Canlı Azalan Ödül Göstergesi -->
      <div class="card" style="padding:10px 12px;">
        <div class="row" style="font-size:12px; margin-bottom:5px;">
          <span>💰 Güncel Ödül (${liveTier.label} · %${liveTier.pct})</span>
          <strong style="color:var(--gold);">${liveTier.reward} € ${liveTier.boostSec > 0 ? `+ ⚡${liveTier.boostSec}sn 2x` : '(Boost yok)'}</strong>
        </div>
        <div class="progress-track" style="height:7px;">
          <div class="progress-fill" style="width:${liveTier.pct}%; background:${liveTier.pct >= 70 ? 'var(--success)' : liveTier.pct >= 45 ? 'var(--warn)' : 'var(--danger)'};"></div>
        </div>
      </div>

      <div class="card" style="text-align:center;">
        ${drawGallowsSVG(wrongCount)}
        <div style="margin-top:6px; font-size:13px; color:var(--muted);">
          İpucu: <strong style="color:var(--text);">${word.turkish}</strong>
          ${word.article ? ` · <span class="art-badge art-${word.article}">${word.article}</span>` : ''}
        </div>
        <div class="hangman-word">${slotsHtml}</div>
      </div>

      ${done ? `
        <div class="feedback-box ${solved ? 'ok' : 'bad'}">
          <div class="row" style="margin-bottom:6px;">
            <strong style="font-size:14px;">
              ${solved
                ? `🏆 ${winResult.label}! +${winResult.reward} € ${winResult.boostSec > 0 ? `(+${winResult.boostSec}sn 2x Boost)` : ''}`
                : `❌ Kaybettin! Doğru kelime: ${word.article ? word.article + ' ' : ''}${word.german}`}
            </strong>
            <button id="hm-tts" class="icon-btn" style="width:32px;height:32px;font-size:13px;">🔊</button>
          </div>
          ${verbForms ? `<div style="font-size:12px; color:#7dd3fc; margin-bottom:4px;">⏱️ Präteritum: <strong>${verbForms.prat}</strong> · Perfekt: <strong>${verbForms.perf}</strong></div>` : ''}
          <div style="font-size:12px; color:#c4b5fd; margin-bottom:4px;">🧬 ${etym}</div>
          <div style="font-size:12px; color:var(--muted); font-style:italic;">"${word.example}"</div>
          <div class="row" style="margin-top:10px;">
            <button id="hm-again" class="btn btn-primary" style="flex:1;">Yeni Tur</button>
            <button id="hm-close" class="btn btn-ghost" style="flex:1;">Şehre Dön</button>
          </div>
        </div>
      ` : `
        <div class="hm-kbd">
          ${GERMAN_LETTERS.map((L) => {
            const used = guessed.has(L);
            const hit = used && [...targetUpper].some((c) => normalizeChar(c) === L);
            const cls = used ? (hit ? 'hit' : 'miss') : '';
            return `<button class="hm-key ${cls}" data-l="${L}" ${used ? 'disabled' : ''}>${L}</button>`;
          }).join('')}
        </div>
      `}
    `;

    if (done) {
      container.querySelector('#hm-tts').onclick = () => speakGerman(word.article ? `${word.article} ${word.german}` : word.german);
      container.querySelector('#hm-again').onclick = () => renderHangmanGame({ container, store, onClose, onFloating });
      container.querySelector('#hm-close').onclick = () => onClose();
    } else {
      container.querySelectorAll('.hm-key').forEach((btn) => {
        btn.onclick = () => {
          const L = btn.dataset.l;
          if (guessed.has(L) || done) return;
          guessed.add(L);
          const has = [...targetUpper].some((c) => normalizeChar(c) === L);
          if (has) {
            SFX.correct();
            if (isSolved()) {
              winResult = store.rewardHangmanWin(word.id, wrongCount);
              SFX.boost();
              speakGerman(word.article ? `${word.article} ${word.german}` : word.german);
              if (onFloating) onFloating(null, `+${winResult.reward}€${winResult.boostSec > 0 ? ' ⚡2x' : ''}`);
            }
          } else {
            wrongCount += 1;
            SFX.wrong();
            if (wrongCount >= maxWrong) {
              store.recordHangmanLoss(word.id);
            }
          }
          render();
        };
      });
    }
  }

  render();
}
