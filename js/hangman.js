// DeutschStadt — das Rätselhaus (Adam Asmaca Kulesi — Açılmış Binaların Ortak Havuzu)

import { getBuildingDef } from './data.js';
import { SFX, speakGerman } from './audio.js';

const GERMAN_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G',
  'H', 'I', 'J', 'K', 'L', 'M', 'N',
  'O', 'P', 'Q', 'R', 'S', 'T', 'U',
  'V', 'W', 'X', 'Y', 'Z', 'Ä', 'Ö',
  'Ü', 'ß'
];

export function renderHangmanGame({ container, store, onClose, onFloating }) {
  // Açılmış binalardaki tek/kısa kelimeleri topla (çok uzun cümleleri filtrele)
  const unlockedIds = store.getBuiltBuildingIds();
  const pool = [];
  unlockedIds.forEach((id) => {
    const def = getBuildingDef(id);
    if (!def || !def.words.length) return;
    def.words.forEach((w) => {
      if (w.german.length <= 22 && !w.german.includes('...')) {
        pool.push({ ...w, buildingName: def.name, level: def.level });
      }
    });
  });

  if (!pool.length) {
    container.innerHTML = `<div class="card">Önce en az bir kelime binası inşa etmelisin.</div>`;
    return;
  }

  // Zayıf kelimelere öncelik ver
  const weakFirst = pool.filter((w) => (store.state.wordStats[w.id]?.weakScore || 0) > 0);
  const word = weakFirst.length && Math.random() < 0.65
    ? weakFirst[Math.floor(Math.random() * weakFirst.length)]
    : pool[Math.floor(Math.random() * pool.length)];

  const targetUpper = word.german.toLocaleUpperCase('de-DE');
  const guessed = new Set();
  const maxWrong = 6;
  let wrongCount = 0;
  let done = false;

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
      <svg viewBox="0 0 180 115" style="width:155px; height:100px; margin:0 auto; display:block;">
        <line x1="20" y1="105" x2="110" y2="105" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
        <line x1="45" y1="105" x2="45" y2="12" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
        <line x1="45" y1="12" x2="115" y2="12" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
        <line x1="115" y1="12" x2="115" y2="26" stroke="#94a3b8" stroke-width="3"/>
        ${wrong >= 1 ? '<circle cx="115" cy="37" r="11" fill="none" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 2 ? '<line x1="115" y1="48" x2="115" y2="75" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 3 ? '<line x1="115" y1="54" x2="98" y2="66" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 4 ? '<line x1="115" y1="54" x2="132" y2="66" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 5 ? '<line x1="115" y1="75" x2="101" y2="94" stroke="#f8fafc" stroke-width="3"/>' : ''}
        ${wrong >= 6 ? '<line x1="115" y1="75" x2="129" y2="94" stroke="#ef4444" stroke-width="3"/>' : ''}
      </svg>
    `;
  }

  function render() {
    const solved = isSolved();
    const failed = wrongCount >= maxWrong;
    done = solved || failed;

    const slotsHtml = [...word.german].map((ch) => {
      if (ch === ' ') return '<span class="hm-slot space"></span>';
      if (!isLetter(ch)) return `<span class="hm-slot">${ch}</span>`;
      const show = done || guessed.has(normalizeChar(ch));
      return `<span class="hm-slot">${show ? ch : ''}</span>`;
    }).join('');

    container.innerHTML = `
      <div class="row" style="font-size:12px; color:var(--muted);">
        <span>Kaynak: <strong>${word.buildingName}</strong> (${word.level})</span>
        <span>Kalan Hak: <strong style="color:${wrongCount >= 4 ? 'var(--danger)' : 'var(--gold)'};">${maxWrong - wrongCount}/${maxWrong}</strong></span>
      </div>

      <div class="card" style="text-align:center;">
        ${drawGallowsSVG(wrongCount)}
        <div style="margin-top:6px; font-size:13px; color:var(--muted);">
          İpucu (Türkçe): <strong style="color:var(--text);">${word.turkish}</strong>
          ${word.article ? ` · <span class="art-badge art-${word.article}">${word.article}</span>` : ''}
        </div>
        <div class="hangman-word">${slotsHtml}</div>
      </div>

      ${done ? `
        <div class="feedback-box ${solved ? 'ok' : 'bad'}">
          <div style="font-weight:800; margin-bottom:4px;">
            ${solved ? '🏆 Kazandın! Tüm şehirde 60sn 2x Gelir Boost aktif!' : `❌ Kaybettin! Doğru kelime: ${word.article ? word.article + ' ' : ''}${word.german}`}
          </div>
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
              const { reward } = store.rewardHangmanWin(word.id);
              SFX.boost();
              speakGerman(word.article ? `${word.article} ${word.german}` : word.german);
              if (onFloating) onFloating(null, `+${reward}€ ⚡2x`);
            }
          } else {
            wrongCount += 1;
            SFX.wrong();
          }
          render();
        };
      });
    }
  }

  render();
}
