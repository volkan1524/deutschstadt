// DeutschStadt — 3 Temel Kelime Mini Oyunu + Her Cevapta Detaylı Öğretici Açıklama + Karışık Seviye Modu

import { ARTICLE_COLORS, BUILDINGS, LEVEL_ORDER, getAllWords, getBuildingDef } from './data.js';
import { SFX, speakGerman } from './audio.js';
import { getEtymologyExplanation, getLevelGuidance, getVerbForms } from './etymology.js';

const TYPE_LABELS = {
  noun: 'İsim (Nomen)',
  verb: 'Fiil (Verb)',
  adj: 'Sıfat / Zarf',
  conj: 'Bağlaç (Konnektor)',
  reflexive: 'Dönüşlü Fiil (Reflexiv)',
  prep_verb: 'Edatlı Fiil (Präposition)',
  nvv: 'Nomen-Verb-Verbindung (NVV)',
  redemittel: 'Akademik Kalıp (Redemittel)',
  idiom: 'Deyim / Kalıp (Redewendung)'
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickWeightedFromList(list, wordStats, usedIds = new Set()) {
  const unused = list.filter((w) => !usedIds.has(w.id));
  const pool = unused.length ? unused : list;
  if (!pool.length) return null;

  // Zayıf kelimelere 4x, hiç görülmemişlere 3x, uzun süredir görülmeyenlere 2x ağırlık ver (tekrar önleme!)
  const now = Date.now();
  const weighted = [];
  pool.forEach((w) => {
    const ws = wordStats[w.id];
    let weight = 1;
    if (ws && ws.weakScore > 0) weight = 4;
    else if (!ws) weight = 3;
    else if (now - (ws.lastSeen || 0) > 45000) weight = 2;
    for (let i = 0; i < weight; i++) weighted.push(w);
  });
  return weighted[Math.floor(Math.random() * weighted.length)];
}

export function renderMiniGameSession({ container, store, plotId, mode = 'work', onComplete, onFloating }) {
  const isWeakMode = mode === 'weak';
  const inst = plotId ? store.state.placed[plotId] : null;
  const def = inst ? getBuildingDef(inst.buildingId) : null;
  const isMixed = mode === 'mixed';

  const weakWords = isWeakMode
    ? store.getWeakWords().map((w) => ({ ...w, sourceBuilding: w.buildingName, sourceTheme: w.level }))
    : [];

  const totalRounds = isWeakMode
    ? Math.min(5, Math.max(1, weakWords.length))
    : mode === 'review' ? 3 : 4;
  let round = 0;
  const usedIdsThisSession = new Set();
  let roundCorrect = 0;
  let totalEarned = 0;

  // Karışık modda o binanın seviyesindeki TÜM binaların kelimeleri (binadan bağımsız!)
  const levelWords = (!isWeakMode && def)
    ? BUILDINGS
        .filter((b) => b.level === def.level && b.words.length > 0)
        .flatMap((b) => b.words.map((w) => ({ ...w, sourceBuilding: `${b.article} ${b.name}`, sourceTheme: b.theme })))
    : [];

  const buildingWords = (!isWeakMode && def)
    ? def.words.map((w) => ({
        ...w,
        sourceBuilding: `${def.article} ${def.name}`,
        sourceTheme: def.theme
      }))
    : [];

  const activePool = isWeakMode ? weakWords : (isMixed ? levelWords : buildingWords);

  const gameTypes = isWeakMode
    ? ['de_to_tr', 'tr_to_de', 'de_to_tr', 'tr_to_de', 'de_to_tr']
    : mode === 'review'
      ? ['de_to_tr', 'tr_to_de', 'de_to_tr']
      : isMixed
        ? ['de_to_tr', 'tr_to_de', 'de_to_tr', 'tr_to_de']
        : ['de_to_tr', 'tr_to_de', 'related', 'tr_to_de'];

  function renderNext() {
    if (round >= totalRounds) {
      if (mode === 'review' && plotId) {
        store.completeReviewRound(plotId);
      }
      if (plotId && (mode === 'work' || mode === 'review' || mode === 'mixed')) {
        store.recordStudySessionComplete({ plotId, mode });
      }
      SFX.boost();
      container.innerHTML = `
        <div class="card" style="text-align:center; padding: 20px;">
          <div style="font-size: 40px;">🎉</div>
          <h3 style="margin: 8px 0 4px;">${mode === 'review' ? 'Müdür Verimi %100 Yenilendi!' : isWeakMode ? 'Hata Tekrarı Tamamlandı!' : isMixed ? `${def.level} Karışık Çalışma Tamamlandı!` : 'Çalışma Turu Tamamlandı!'}</h3>
          <p style="color: var(--muted); font-size: 13px; margin: 0 0 14px;">
            ${roundCorrect}/${totalRounds} doğru cevap · Toplam Kazanç: <strong style="color: var(--gold);">+${totalEarned} €</strong>
          </p>
          <button id="mg-finish-btn" class="btn btn-primary btn-full">Şehre Dön</button>
        </div>
      `;
      container.querySelector('#mg-finish-btn').onclick = () => onComplete();
      return;
    }

    const type = gameTypes[round % gameTypes.length];
    if (type === 'related') {
      renderRelatedGame();
    } else {
      renderChoiceGame(type);
    }
  }

  function renderChoiceGame(type) {
    const word = pickWeightedFromList(activePool, store.state.wordStats, usedIdsThisSession);
    if (!word) return onComplete();
    usedIdsThisSession.add(word.id);

    const needsArticle = Boolean(word.article);
    let selectedArticle = null;
    let answered = false;

    // Çeldirici seçimi: Soruların ~%50'sinde (veya önceden çözülmüş kelimelerde) akıllı yakın çeldiriciler kullan!
    const wordLevel = (def && def.level) || word.level || store.getCurrentLevel();
    const wordBuildingId = (def && def.id) || word.buildingId || null;
    const seenBefore = (store.state.wordStats[word.id]?.correct || 0) > 0;
    const useSmartDistractors = Math.random() < (seenBefore ? 0.65 : 0.48);

    const allOther = getAllWords().filter((w) => w.id !== word.id && w.turkish !== word.turkish);
    let distractors;
    if (useSmartDistractors) {
      const targetClean = word.german.toLowerCase().replace(/^sich\s+/, '');
      const scored = allOther.map((cand) => {
        let score = Math.random() * 1.6; // hafif çeşitlilik
        if (wordBuildingId && cand.buildingId === wordBuildingId) score += 5.5;
        if (cand.type === word.type) score += 4.0;
        if (cand.level === wordLevel) score += 2.2;
        if (word.article && cand.article === word.article) score += 1.8;
        const cClean = cand.german.toLowerCase().replace(/^sich\s+/, '');
        if (targetClean.slice(0, 3) === cClean.slice(0, 3)) score += 4.2;
        else if (targetClean.slice(0, 2) === cClean.slice(0, 2)) score += 2.0;
        // Aynı son ek veya kök paylaşımı (ör. -steigen, -fahren, -ung, -heit)
        if (targetClean.length >= 6 && cClean.length >= 6 && targetClean.slice(-4) === cClean.slice(-4)) score += 3.5;
        if (Math.abs(targetClean.length - cClean.length) <= 2) score += 1.0;
        return { cand, score };
      });
      scored.sort((a, b) => b.score - a.score);
      // En güçlü 6 çeldiriciden 3'ünü karıştırarak al (her seferinde aynı 3 şık çıkmasın)
      distractors = shuffle(scored.slice(0, 6).map((x) => x.cand)).slice(0, 3);
    } else {
      const sameTypeLevel = shuffle(allOther.filter((w) => w.type === word.type && w.level === wordLevel));
      const sameType = shuffle(allOther.filter((w) => w.type === word.type && w.level !== wordLevel));
      const fallback = shuffle(allOther.filter((w) => w.type !== word.type));
      distractors = [...sameTypeLevel, ...sameType, ...fallback].slice(0, 3);
    }
    const options = shuffle([word, ...distractors]);

    const comboMult = store.getComboMultiplier();
    const isWeak = (store.state.wordStats[word.id]?.weakScore || 0) > 0;
    const typeLabel = TYPE_LABELS[word.type] || word.type;

    container.innerHTML = `
      <div class="row" style="font-size:12px; color: var(--muted);">
        <span>Soru ${round + 1}/${totalRounds} · ${type === 'de_to_tr' ? 'Kelimeden Anlam Bul' : 'Anlamdan Kelime Bul'}</span>
        <span>${comboMult > 1 ? `🔥 x${comboMult}` : ''} ${isWeak ? '⚡ Zayıf' : ''}</span>
      </div>

      <div class="quiz-word-box">
        <div class="row" style="justify-content:center; gap:8px;">
          <span class="lvl-chip">${wordLevel} · ${typeLabel}</span>
          ${type === 'de_to_tr' ? `<button id="mg-tts" class="icon-btn" style="width:34px;height:34px;font-size:15px;" title="Telaffuz">🔊</button>` : ''}
        </div>
        <div class="quiz-word">
          ${type === 'de_to_tr'
            ? (word.article ? `<span style="color:var(--muted);">___</span> ${word.german}` : word.german)
            : word.turkish}
        </div>
        ${needsArticle ? `<div style="font-size:12px; color:var(--muted);">Önce <strong>der / die / das</strong> artikelini seç (ekstra +%35 € bonus!)</div>` : ''}
      </div>

      ${needsArticle ? `
        <div class="article-picker">
          <button class="art-btn art-der" data-art="der">der</button>
          <button class="art-btn art-die" data-art="die">die</button>
          <button class="art-btn art-das" data-art="das">das</button>
        </div>
      ` : ''}

      <div class="quiz-options">
        ${options.map((o) => `
          <button class="opt-btn" data-id="${o.id}">
            <span>${type === 'de_to_tr' ? o.turkish : o.german}</span>
          </button>
        `).join('')}
      </div>

      <div id="mg-feedback" class="hidden"></div>
    `;

    const ttsBtn = container.querySelector('#mg-tts');
    if (ttsBtn) {
      // Soru aşamasında artikeli kopya vermemek için isimleri artikelsiz (tts_bare) seslendir;
      // cevap verildikten sonra açıklama kutusunda artikel + kelime birlikte okunur!
      ttsBtn.onclick = () => speakGerman(word.german, word.id, { bare: Boolean(word.article) });
    }

    container.querySelectorAll('.art-btn').forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        selectedArticle = btn.dataset.art;
        container.querySelectorAll('.art-btn').forEach((b) => b.classList.toggle('active', b === btn));
      };
    });

    container.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const chosenId = btn.dataset.id;
        const meaningOk = chosenId === word.id;
        const articleOk = needsArticle ? selectedArticle === word.article : true;

        const res = store.recordAnswer({
          plotId,
          wordId: word.id,
          isCorrect: meaningOk,
          articleTested: needsArticle && selectedArticle !== null,
          articleCorrect: articleOk,
          isReview: mode === 'review'
        });

        if (meaningOk) {
          roundCorrect += 1;
          totalEarned += res.earned;
          SFX.correct();
          speakGerman(word.article ? `${word.article} ${word.german}` : word.german);
          if (onFloating) onFloating(plotId, `+${res.earned}€`);
        } else {
          SFX.wrong();
        }

        container.querySelectorAll('.opt-btn').forEach((b) => {
          b.disabled = true;
          if (b.dataset.id === word.id) b.classList.add('correct');
          else if (b === btn) b.classList.add('wrong');
        });

        // Doğru da olsa yanlış da olsa (sallama ihtimaline karşı) HER ZAMAN:
        // 1) Etimolojik açıklama, 2) Kullanıcının seviyesine göre soru/kullanım açıklaması, 3) Tüm şıkların açıklaması!
        const userLevel = store.getCurrentLevel();
        const etym = getEtymologyExplanation(word, userLevel);
        const levelTip = getLevelGuidance(word, userLevel);
        const verbForms = getVerbForms(word);
        const verbFormsHtml = verbForms
          ? `<div style="margin-top:6px; padding:6px 8px; border-radius:8px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.28); font-size:12px; color:#e0f2fe;">
               <strong style="color:#38bdf8;">⏱️ Fiil Zamanları:</strong>
               Präteritum: <strong>${verbForms.prat}</strong> · Perfekt: <strong>${verbForms.perf}</strong>
             </div>`
          : '';
        const artBadge = word.article
          ? `<span class="art-badge art-${word.article}">${word.article}</span> `
          : '';
        const artExplain = needsArticle
          ? (articleOk
              ? `<div style="font-size:12px; color:#86efac; margin-top:4px;">✓ Artikel doğru: <strong>${word.article} ${word.german}</strong></div>`
              : `<div style="font-size:12px; color:#fde047; margin-top:4px;">💡 Artikel notu: Doğru artikel <strong>${word.article}</strong> (${word.article} ${word.german}).</div>`)
          : '';

        const optionsBreakdownHtml = options.map((opt) => {
          const isTarget = opt.id === word.id;
          const isPickedWrong = !isTarget && opt.id === chosenId;
          const badge = isTarget ? '✅' : isPickedWrong ? '❌' : '▫️';
          const optArt = opt.article
            ? `<span class="art-badge art-${opt.article}" style="padding:1px 5px; font-size:10px;">${opt.article}</span> `
            : '';
          const optNote = isTarget
            ? 'Doğru cevap'
            : isPickedWrong
              ? 'Senin seçimin (farklı anlam)'
              : 'Diğer şık';
          return `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 8px; border-radius:8px; background:${isTarget ? 'rgba(34,197,94,0.14)' : isPickedWrong ? 'rgba(239,68,68,0.14)' : 'rgba(15,23,42,0.45)'}; font-size:12px;">
              <div>
                <span>${badge}</span> ${optArt}<strong>${opt.german}</strong> = ${opt.turkish}
                <span style="color:var(--muted); font-size:11px;">(${optNote})</span>
              </div>
              <button class="icon-btn opt-tts" data-say="${opt.article ? opt.article + ' ' + opt.german : opt.german}" style="width:28px;height:28px;font-size:11px;flex-shrink:0;">🔊</button>
            </div>
          `;
        }).join('');

        const fb = container.querySelector('#mg-feedback');
        fb.className = `feedback-box ${meaningOk ? 'ok' : 'bad'}`;
        fb.innerHTML = `
          <div class="row" style="margin-bottom:6px;">
            <strong style="font-size:14px;">
              ${meaningOk ? `✅ Doğru! +${res.earned} €` : '❌ Yanlış — Hata Defterine eklendi'}
            </strong>
            <button id="mg-fb-tts" class="icon-btn" style="width:34px;height:34px;font-size:14px;" title="Dinle">🔊</button>
          </div>
          <div style="background:rgba(15,23,42,0.6); padding:10px; border-radius:10px; margin-bottom:8px;">
            <div style="font-size:11px; color:var(--primary); font-weight:700; margin-bottom:3px;">📖 SORU AÇIKLAMASI · ${typeLabel} (${word.sourceBuilding})</div>
            <div style="font-size:15px;">${artBadge}<strong>${word.german}</strong> = <strong>${word.turkish}</strong></div>
            ${artExplain}
            ${verbFormsHtml}
            <div style="margin-top:7px; padding-top:7px; border-top:1px solid rgba(148,163,184,0.2); font-size:12px; color:#e2e8f0;">
              <strong style="color:#c4b5fd;">🧬 Etimoloji &amp; Kök:</strong> ${etym}
            </div>
            <div style="margin-top:6px; font-size:12px; color:#bae6fd;">
              <strong>🎓 ${userLevel} Seviye Notu:</strong> ${levelTip}
            </div>
            <div style="color:#cbd5e1; margin-top:6px; font-size:12px;"><em>Örnek:</em> "${word.example}"</div>
          </div>
          <div style="margin-bottom:10px;">
            <div style="font-size:11px; color:var(--muted); font-weight:700; margin-bottom:5px;">📋 TÜM ŞIKLARIN AÇIKLAMASI</div>
            <div style="display:flex; flex-direction:column; gap:5px;">${optionsBreakdownHtml}</div>
          </div>
          <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
        `;
        fb.querySelector('#mg-fb-tts').onclick = () => speakGerman(word.article ? `${word.article} ${word.german}` : word.german);
        fb.querySelectorAll('.opt-tts').forEach((b) => {
          b.onclick = () => speakGerman(b.dataset.say);
        });
        fb.querySelector('#mg-next').onclick = () => {
          round += 1;
          renderNext();
        };
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    });
  }

  function renderRelatedGame() {
    // Bağlantılı kelimeleri seçme: Bu oturumda henüz çıkmamış kelimelere öncelik ver
    const freshOwn = def.words.filter((w) => !usedIdsThisSession.has(w.id));
    const ownSource = freshOwn.length >= 3 ? freshOwn : def.words;
    const ownWords = shuffle(ownSource).slice(0, 3).map((w) => {
      usedIdsThisSession.add(w.id);
      return {
        ...w,
        isOwn: true,
        ownerLabel: `${def.article} ${def.name}`
      };
    });
    const defLevelIdx = LEVEL_ORDER.indexOf(def.level);
    const nearbyBuildings = BUILDINGS.filter(
      (b) => b.id !== def.id && b.words.length > 0 && Math.abs(LEVEL_ORDER.indexOf(b.level) - defLevelIdx) <= 1
    );
    const fallbackBuildings = BUILDINGS.filter((b) => b.id !== def.id && b.words.length > 0);
    const distractorSource = nearbyBuildings.length ? nearbyBuildings : fallbackBuildings;
    const otherWords = shuffle(
      distractorSource
        .flatMap((b) => b.words.map((w) => ({ ...w, isOwn: false, ownerLabel: `${b.article} ${b.name}` })))
    ).slice(0, 3);
    const cards = shuffle([...ownWords, ...otherWords]);
    const ownIds = new Set(ownWords.map((w) => w.id));
    const picked = new Set();
    let submitted = false;

    container.innerHTML = `
      <div class="row" style="font-size:12px; color: var(--muted);">
        <span>Soru ${round + 1}/${totalRounds} · Bağlantılı Kelimeleri Seç</span>
        <span class="lvl-chip">${def.level}</span>
      </div>

      <div class="quiz-word-box">
        <div style="font-size:12px; color:var(--muted);">Tema: <strong>${def.theme}</strong></div>
        <div class="quiz-word" style="font-size:18px;">
          <span class="art-badge art-${def.article}">${def.article}</span> ${def.name} ile ilgili <strong>3 kelimeyi</strong> seç
        </div>
      </div>

      <div class="related-grid">
        ${cards.map((w) => `
          <button class="opt-btn" data-id="${w.id}" style="justify-content:center; text-align:center;">
            <span>${w.article ? `<span style="color:${ARTICLE_COLORS[w.article]}; font-weight:800;">${w.article}</span> ` : ''}${w.german}</span>
          </button>
        `).join('')}
      </div>

      <button id="mg-check-rel" class="btn btn-primary btn-full" disabled>Seçimleri Kontrol Et (0/3)</button>
      <div id="mg-feedback" class="hidden"></div>
    `;

    const checkBtn = container.querySelector('#mg-check-rel');
    container.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.onclick = () => {
        if (submitted) return;
        const id = btn.dataset.id;
        if (picked.has(id)) {
          picked.delete(id);
          btn.classList.remove('selected');
        } else if (picked.size < 3) {
          picked.add(id);
          btn.classList.add('selected');
        }
        checkBtn.textContent = `Seçimleri Kontrol Et (${picked.size}/3)`;
        checkBtn.disabled = picked.size !== 3;
      };
    });

    checkBtn.onclick = () => {
      if (submitted || picked.size !== 3) return;
      submitted = true;
      checkBtn.classList.add('hidden');
      const allRight = [...picked].every((id) => ownIds.has(id));

      const res = store.recordAnswer({
        plotId,
        wordId: ownWords[0].id,
        isCorrect: allRight,
        isReview: mode === 'review'
      });

      if (allRight) {
        roundCorrect += 1;
        totalEarned += res.earned;
        SFX.correct();
        if (onFloating) onFloating(plotId, `+${res.earned}€`);
      } else {
        SFX.wrong();
      }

      container.querySelectorAll('.opt-btn').forEach((b) => {
        b.disabled = true;
        if (ownIds.has(b.dataset.id)) b.classList.add('correct');
        else if (picked.has(b.dataset.id)) b.classList.add('wrong');
      });

      // Sallama ihtimaline karşı TÜM 6 kelimenin anlamını, artikelini, etimolojisini ve ait olduğu binayı açıkla!
      const userLevel = store.getCurrentLevel();
      const orderedExplain = [...ownWords, ...otherWords];
      const fb = container.querySelector('#mg-feedback');
      fb.className = `feedback-box ${allRight ? 'ok' : 'bad'}`;
      fb.innerHTML = `
        <div style="font-weight:800; margin-bottom:8px;">
          ${allRight ? `✅ Süper! 3/3 doğru bağlantılı kelime (+${res.earned} €)` : '❌ Bazı seçimler başka temaya aitti — tüm kelimelerin anlam ve etimolojileri:'}
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">
          ${orderedExplain.map((w) => `
            <div style="background:rgba(15,23,42,0.55); padding:8px 10px; border-radius:8px; font-size:12px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <div>
                  <span>${w.isOwn ? '✅' : '▫️'}</span>
                  ${w.article ? `<span class="art-badge art-${w.article}" style="padding:1px 6px; font-size:11px;">${w.article}</span> ` : ''}
                  <strong>${w.german}</strong> = ${w.turkish}
                  <span style="color:var(--muted);">(${w.ownerLabel})</span>
                </div>
                <button class="icon-btn rel-tts" data-say="${w.article ? w.article + ' ' + w.german : w.german}" style="width:30px;height:30px;font-size:12px;flex-shrink:0;">🔊</button>
              </div>
              <div style="color:#c4b5fd; font-size:11px; margin-top:4px;">🧬 ${getEtymologyExplanation(w, userLevel)}</div>
            </div>
          `).join('')}
        </div>
        <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
      `;

      fb.querySelectorAll('.rel-tts').forEach((b) => {
        b.onclick = () => speakGerman(b.dataset.say);
      });
      fb.querySelector('#mg-next').onclick = () => {
        round += 1;
        renderNext();
      };
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
  }

  renderNext();
}
