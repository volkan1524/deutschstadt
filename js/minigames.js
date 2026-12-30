// DeutschStadt — 3 Temel Kelime Mini Oyunu + Her Cevapta Detaylı Öğretici Açıklama + Karışık Seviye Modu

import { ARTICLE_COLORS, BUILDINGS, LEVEL_ORDER, getAllWords, getBuildingDef } from './data.js';
import { SFX, preloadLevelPack, speakGerman } from './audio.js';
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

// "Bağlantılı Kelimeleri Seç" için soyut/gramer binaları devre dışı (hem hedef hem çeldirici)
const RELATED_DISABLED_BUILDINGS = new Set([
  'sprachschule', 'rathaus', 'tech_hub', 'forschungslabor', 'kulturzentrum', 'raetselhaus'
]);

// Birbirine semantik olarak çok yakın binalar ASLA birbirine çeldirici olmasın!
const RELATED_CONFLICTS = {
  baeckerei: new Set(['wohnhaus', 'einkaufszentrum', 'stripclub']),
  wohnhaus: new Set(['baeckerei', 'einkaufszentrum']),
  bahnhof: new Set(['reisebuero', 'sportstadion']),
  sportstadion: new Set(['reisebuero', 'krankenhaus', 'stripclub', 'bahnhof']),
  einkaufszentrum: new Set(['baeckerei', 'wohnhaus', 'krankenhaus', 'reisebuero', 'business_tower']),
  krankenhaus: new Set(['einkaufszentrum', 'sportstadion', 'reisebuero']),
  reisebuero: new Set(['bahnhof', 'einkaufszentrum', 'sportstadion', 'krankenhaus']),
  stripclub: new Set(['baeckerei', 'sportstadion', 'business_tower']),
  business_tower: new Set(['einkaufszentrum', 'stripclub'])
};

// Somut binaların içinde başka temalarla karışabilecek belirsiz kelimeler (related dışı tutulur)
const RELATED_EXCLUDED_IDS = new Set([
  // Einkaufszentrum
  'ek4', 'ek5', 'ek19', 'ek20', 'ek22', 'ek23', 'ek24', 'ek25', 'ek26', 'ek27', 'ek28', 'ek29', 'ek33', 'ek34', 'ek36', 'ek37', 'ek38', 'ek39', 'ek40',
  // Wohnhaus
  'w5', 'w8', 'w10', 'w12', 'w20', 'w21', 'w22', 'w26',
  // Restaurant (baeckerei)
  'b9', 'b24', 'b25', 'b26',
  // Bahnhof
  'bh2', 'bh3', 'bh4', 'bh5', 'bh6', 'bh7', 'bh8', 'bh10', 'bh25', 'bh26',
  // Sportstadion
  'st15', 'st20', 'st24', 'st25', 'st26', 'st27', 'st29', 'st30', 'st31', 'st36', 'st40',
  // Krankenhaus
  'k3', 'k7', 'k8',
  // Reisebüro
  'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10', 'r20', 'r21', 'r24', 'r25',
  // Stripclub
  'sc3', 'sc5', 'sc6', 'sc7', 'sc14', 'sc16', 'sc22', 'sc23', 'sc24', 'sc25', 'sc26', 'sc28',
  // Business-Tower
  'bt5', 'bt6', 'bt7', 'bt8', 'bt9', 'bt18', 'bt20', 'bt21', 'bt22', 'bt23'
]);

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

  const levelIdx = def ? LEVEL_ORDER.indexOf(def.level) : store.getCurrentLevelIndex();
  if (def && def.level) preloadLevelPack(def.level);
  const hasVerbsInPool = activePool.some((w) => ['verb', 'reflexive', 'prep_verb'].includes(w.type));
  const allowVerbTense = levelIdx >= 1 && hasVerbsInPool; // A2 ve üstü

  let gameTypes;
  if (isWeakMode) {
    gameTypes = ['de_to_tr', 'listen_to_tr', 'cloze', 'tr_to_de', 'listen_to_tr'];
  } else if (mode === 'review') {
    gameTypes = ['listen_to_tr', 'cloze', 'tr_to_de'];
  } else if (isMixed) {
    gameTypes = [
      Math.random() < 0.55 ? 'listen_to_tr' : 'de_to_tr',
      'cloze',
      activePool.length >= 4 ? 'match' : 'tr_to_de',
      allowVerbTense && Math.random() < 0.65 ? 'verb_tense' : 'tr_to_de'
    ];
  } else {
    const canRunRelated = def && !RELATED_DISABLED_BUILDINGS.has(def.id);
    gameTypes = [
      Math.random() < 0.5 ? 'listen_to_tr' : 'de_to_tr',
      'cloze',
      (canRunRelated && Math.random() < 0.45) ? 'related' : (activePool.length >= 4 ? 'match' : 'tr_to_de'),
      allowVerbTense && Math.random() < 0.6 ? 'verb_tense' : 'tr_to_de'
    ];
  }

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
    } else if (type === 'listen_to_tr') {
      renderListenGame();
    } else if (type === 'cloze') {
      renderClozeGame();
    } else if (type === 'match') {
      renderMatchGame();
    } else if (type === 'verb_tense') {
      renderVerbTenseGame();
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
        requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'end' }));
      };
    });
  }

  function renderRelatedGame() {
    // Soyut binalarda veya yeterli tema-güçlü isim yoksa otomatik 4'lü Eşleştirme'ye geç
    if (!def || RELATED_DISABLED_BUILDINGS.has(def.id)) {
      return renderMatchGame();
    }

    // Sadece bu binanın temasına gerçekten ait somut isimleri (noun) seç — böylece artikel/tür kopyası oluşmaz!
    const eligibleOwn = def.words.filter((w) => w.type === 'noun' && !RELATED_EXCLUDED_IDS.has(w.id));
    if (eligibleOwn.length < 3) {
      return renderMatchGame();
    }
    const freshOwn = eligibleOwn.filter((w) => !usedIdsThisSession.has(w.id));
    const ownSource = freshOwn.length >= 3 ? freshOwn : eligibleOwn;
    const ownWords = shuffle(ownSource).slice(0, 3).map((w) => {
      usedIdsThisSession.add(w.id);
      return {
        ...w,
        isOwn: true,
        ownerLabel: `${def.article} ${def.name}`
      };
    });

    // Çeldiriciler: Sadece somut, çatışmasız binalardan ve AYNI türde (noun) kelimeler seç!
    const conflicts = RELATED_CONFLICTS[def.id] || new Set();
    const safeBuildings = BUILDINGS.filter(
      (b) => b.id !== def.id && !RELATED_DISABLED_BUILDINGS.has(b.id) && !conflicts.has(b.id) && b.words.length > 0
    );
    const otherPool = safeBuildings.flatMap((b) =>
      b.words
        .filter((w) => w.type === 'noun' && !RELATED_EXCLUDED_IDS.has(w.id))
        .map((w) => ({ ...w, isOwn: false, ownerLabel: `${b.article} ${b.name}` }))
    );
    if (otherPool.length < 3) {
      return renderMatchGame();
    }
    const otherWords = shuffle(otherPool).slice(0, 3);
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
      const missedOwn = ownWords.filter((w) => !picked.has(w.id));
      const wrongPicked = otherWords.filter((w) => picked.has(w.id));

      // Gerçekten kaçırılan kelimeyi Hata Defterine işle (önceden körü körüne ownWords[0] yazılıyordu!)
      const primaryWordId = allRight ? ownWords[0].id : (missedOwn[0]?.id || ownWords[0].id);
      const res = store.recordAnswer({
        plotId,
        wordId: primaryWordId,
        isCorrect: allRight,
        isReview: mode === 'review'
      });

      if (allRight) {
        // Diğer 2 doğru kelimenin de görülme/ustalık kaydını güncelle
        ownWords.slice(1).forEach((w) => {
          const ws = store.state.wordStats[w.id] || { correct: 0, wrong: 0, lastSeen: Date.now(), weakScore: 0 };
          ws.correct += 1;
          ws.lastSeen = Date.now();
          ws.weakScore = Math.max(0, ws.weakScore - 1);
          store.state.wordStats[w.id] = ws;
        });
        store.save();
        roundCorrect += 1;
        totalEarned += res.earned;
        SFX.correct();
        if (onFloating) onFloating(plotId, `+${res.earned}€`);
      } else {
        missedOwn.slice(1).forEach((w) => {
          const ws = store.state.wordStats[w.id] || { correct: 0, wrong: 0, lastSeen: Date.now(), weakScore: 0 };
          ws.wrong += 1;
          ws.lastSeen = Date.now();
          ws.weakScore = Math.min(5, ws.weakScore + 2);
          store.state.wordStats[w.id] = ws;
        });
        store.save();
        SFX.wrong();
      }

      container.querySelectorAll('.opt-btn').forEach((b) => {
        b.disabled = true;
        if (ownIds.has(b.dataset.id)) b.classList.add('correct');
        else if (picked.has(b.dataset.id)) b.classList.add('wrong');
      });

      // Hangi seçimin yanlış, hangisinin kaçırıldığını net vurgulayarak TÜM 6 kelimeyi açıkla!
      const userLevel = store.getCurrentLevel();
      const orderedExplain = [...ownWords, ...otherWords];
      const fb = container.querySelector('#mg-feedback');
      fb.className = `feedback-box ${allRight ? 'ok' : 'bad'}`;
      fb.innerHTML = `
        <div style="font-weight:800; margin-bottom:8px;">
          ${allRight ? `✅ Süper! 3/3 doğru bağlantılı kelime (+${res.earned} €)` : `❌ ${wrongPicked.length} seçim başka temaya aitti — detayları incele:`}
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">
          ${orderedExplain.map((w) => {
            const wasPicked = picked.has(w.id);
            const icon = w.isOwn ? (wasPicked ? '✅' : '⚠️') : (wasPicked ? '❌' : '▫️');
            const tag = w.isOwn
              ? (wasPicked ? 'Doğru seçim' : 'Kaçırdığın kelime')
              : (wasPicked ? `Senin yanlış seçimin → ${w.ownerLabel}` : w.ownerLabel);
            const bg = w.isOwn
              ? (wasPicked ? 'rgba(34,197,94,0.14)' : 'rgba(245,158,11,0.15)')
              : (wasPicked ? 'rgba(239,68,68,0.16)' : 'rgba(15,23,42,0.55)');
            return `
              <div style="background:${bg}; padding:8px 10px; border-radius:8px; font-size:12px;">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                  <div>
                    <span>${icon}</span>
                    ${w.article ? `<span class="art-badge art-${w.article}" style="padding:1px 6px; font-size:11px;">${w.article}</span> ` : ''}
                    <strong>${w.german}</strong> = ${w.turkish}
                    <span style="color:var(--muted);">(${tag})</span>
                  </div>
                  <button class="icon-btn rel-tts" data-id="${w.id}" data-say="${w.article ? w.article + ' ' + w.german : w.german}" style="width:30px;height:30px;font-size:12px;flex-shrink:0;">🔊</button>
                </div>
                <div style="color:#c4b5fd; font-size:11px; margin-top:4px;">🧬 ${getEtymologyExplanation(w, userLevel)}</div>
              </div>
            `;
          }).join('')}
        </div>
        <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
      `;

      fb.querySelectorAll('.rel-tts').forEach((b) => {
        b.onclick = () => speakGerman(b.dataset.say, b.dataset.id);
      });
      fb.querySelector('#mg-next').onclick = () => {
        round += 1;
        renderNext();
      };
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
  }

  // YENİ SORU TİPİ 1: 🎧 Dinle & Bul (Hörverstehen)
  function renderListenGame() {
    const word = pickWeightedFromList(activePool, store.state.wordStats, usedIdsThisSession);
    if (!word) return renderChoiceGame('de_to_tr');
    usedIdsThisSession.add(word.id);

    const needsArticle = Boolean(word.article);
    let selectedArticle = null;
    let answered = false;

    const wordLevel = (def && def.level) || word.level || store.getCurrentLevel();
    const allOther = getAllWords().filter((w) => w.id !== word.id && w.turkish !== word.turkish);
    const samePool = shuffle(allOther.filter((w) => w.type === word.type && w.level === wordLevel));
    const fallback = shuffle(allOther.filter((w) => w.type !== word.type || w.level !== wordLevel));
    const options = shuffle([word, ...[...samePool, ...fallback].slice(0, 3)]);
    const typeLabel = TYPE_LABELS[word.type] || word.type;

    container.innerHTML = `
      <div class="row" style="font-size:12px; color: var(--muted);">
        <span>Soru ${round + 1}/${totalRounds} · 🎧 Dinle &amp; Anlamını Bul</span>
        <span class="lvl-chip">${wordLevel} · Hörverstehen</span>
      </div>

      <div class="quiz-word-box">
        <div style="font-size:12px; color:var(--muted);">Kelimeyi dinle ve doğru Türkçe anlamını seç</div>
        <button id="mg-listen-play" class="listen-hero-btn">🔊 Kelimeyi Dinle</button>
        ${needsArticle ? `<div style="font-size:12px; color:var(--muted);">İstersen önce <strong>der / die / das</strong> artikelini de tahmin et (+%25 € bonus!)</div>` : ''}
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
            <span>${o.turkish}</span>
          </button>
        `).join('')}
      </div>

      <div id="mg-feedback" class="hidden"></div>
    `;

    const listenBtn = container.querySelector('#mg-listen-play');
    const playTarget = () => {
      speakGerman(word.german, word.id, {
        bare: Boolean(word.article),
        onState: (st) => {
          if (!listenBtn) return;
          if (st === 'loading') listenBtn.textContent = '⏳ Ses Yükleniyor...';
          else if (st === 'playing') listenBtn.textContent = '🔊 Çalıyor...';
          else if (st === 'muted') listenBtn.textContent = '🔇 Ses Kapalı (🔊 menüsünden aç)';
          else if (st === 'blocked') listenBtn.textContent = '🔊 Dinlemek İçin Dokun';
          else listenBtn.textContent = '🔊 Kelimeyi Tekrar Dinle';
        }
      });
    };
    listenBtn.onclick = playTarget;
    setTimeout(playTarget, 120);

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
        const chosenWord = options.find((o) => o.id === chosenId);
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
          speakGerman(word.article ? `${word.article} ${word.german}` : word.german, word.id);
          if (onFloating) onFloating(plotId, `+${res.earned}€`);
        } else {
          SFX.wrong();
        }

        container.querySelectorAll('.opt-btn').forEach((b) => {
          b.disabled = true;
          if (b.dataset.id === word.id) b.classList.add('correct');
          else if (b === btn) b.classList.add('wrong');
        });

        const userLevel = store.getCurrentLevel();
        const etym = getEtymologyExplanation(word, userLevel);
        const verbForms = getVerbForms(word);
        const artBadge = word.article ? `<span class="art-badge art-${word.article}">${word.article}</span> ` : '';
        const wrongContrast = (!meaningOk && chosenWord)
          ? `<div style="margin-top:6px; padding:7px 9px; border-radius:8px; background:rgba(239,68,68,0.16); border:1px solid rgba(239,68,68,0.35); font-size:12px; color:#fecaca;">
               <strong>🔎 Neden Yanlış?</strong> Senin seçtiğin <strong>"${chosenWord.turkish}"</strong> Almancada <strong>${chosenWord.article ? chosenWord.article + ' ' : ''}${chosenWord.german}</strong> demektir. Duyduğun kelime ise <strong>${word.article ? word.article + ' ' : ''}${word.german}</strong> (= ${word.turkish}) idi.
             </div>`
          : '';

        const fb = container.querySelector('#mg-feedback');
        fb.className = `feedback-box ${meaningOk ? 'ok' : 'bad'}`;
        fb.innerHTML = `
          <div class="row" style="margin-bottom:6px;">
            <strong style="font-size:14px;">${meaningOk ? `✅ Harika Kulak! +${res.earned} €` : '❌ Yanlış — Hata Defterine eklendi'}</strong>
            <button id="mg-fb-tts" class="icon-btn" style="width:34px;height:34px;font-size:14px;">🔊</button>
          </div>
          <div style="background:rgba(15,23,42,0.6); padding:10px; border-radius:10px; margin-bottom:8px;">
            <div style="font-size:11px; color:var(--primary); font-weight:700; margin-bottom:3px;">🎧 DUYDUĞUN KELİME · ${typeLabel}</div>
            <div style="font-size:16px;">${artBadge}<strong>${word.german}</strong> = <strong>${word.turkish}</strong></div>
            ${wrongContrast}
            ${verbForms ? `<div style="margin-top:6px; font-size:12px; color:#7dd3fc;">⏱️ Präteritum: <strong>${verbForms.prat}</strong> · Perfekt: <strong>${verbForms.perf}</strong></div>` : ''}
            <div style="margin-top:6px; font-size:12px; color:#c4b5fd;">🧬 ${etym}</div>
            <div style="margin-top:5px; font-size:12px; color:#cbd5e1;"><em>Örnek:</em> "${word.example}"</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:10px;">
            ${options.map((opt) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:5px 8px; border-radius:8px; background:${opt.id === word.id ? 'rgba(34,197,94,0.14)' : opt.id === chosenId ? 'rgba(239,68,68,0.14)' : 'rgba(15,23,42,0.45)'}; font-size:12px;">
                <div>${opt.id === word.id ? '✅' : opt.id === chosenId ? '❌' : '▫️'} ${opt.article ? `<strong>${opt.article}</strong> ` : ''}<strong>${opt.german}</strong> = ${opt.turkish}</div>
                <button class="icon-btn opt-tts" data-id="${opt.id}" data-say="${opt.article ? opt.article + ' ' + opt.german : opt.german}" style="width:28px;height:28px;font-size:11px;flex-shrink:0;">🔊</button>
              </div>
            `).join('')}
          </div>
          <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
        `;
        fb.querySelector('#mg-fb-tts').onclick = () => speakGerman(word.article ? `${word.article} ${word.german}` : word.german, word.id);
        fb.querySelectorAll('.opt-tts').forEach((b) => {
          b.onclick = () => speakGerman(b.dataset.say, b.dataset.id);
        });
        fb.querySelector('#mg-next').onclick = () => { round += 1; renderNext(); };
        requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'end' }));
      };
    });
  }

  // YENİ SORU TİPİ 2: 🧩 Cümle Boşluk Doldurma (Lückentext)
  function renderClozeGame() {
    const candidates = activePool.filter((w) => {
      if (!w.example || usedIdsThisSession.has(w.id)) return false;
      const clean = (w.german || '').replace(/\s*\(.*?\)/g, '').replace(/^sich\s+/, '').trim();
      if (!clean || clean.includes(' ') || clean.length < 3) return false;
      const stem = clean.length >= 6 ? clean.slice(0, Math.max(4, clean.length - 2)) : clean;
      return new RegExp(stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(w.example);
    });
    const word = candidates.length ? pickWeightedFromList(candidates, store.state.wordStats, usedIdsThisSession) : null;
    if (!word) return renderChoiceGame('de_to_tr');
    usedIdsThisSession.add(word.id);

    const clean = word.german.replace(/\s*\(.*?\)/g, '').replace(/^sich\s+/, '').trim();
    const stem = clean.length >= 6 ? clean.slice(0, Math.max(4, clean.length - 2)) : clean;
    const tokenRe = new RegExp(`([A-Za-zÄÖÜäöüß-]*${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[A-Za-zÄÖÜäöüß-]*)`, 'i');
    const matchedForm = (word.example.match(tokenRe) || [clean])[0];
    const blankedSentence = word.example.replace(tokenRe, '<span class="cloze-blank">_______</span>');
    const filledSentence = word.example.replace(tokenRe, `<strong style="color:#86efac; text-decoration:underline;">${matchedForm}</strong>`);

    const wordLevel = (def && def.level) || word.level || store.getCurrentLevel();
    const allOther = getAllWords().filter((w) => w.id !== word.id && w.german !== word.german && !w.german.includes(' '));
    const sameType = shuffle(allOther.filter((w) => w.type === word.type && w.level === wordLevel));
    const otherSameType = shuffle(allOther.filter((w) => w.type === word.type && w.level !== wordLevel));
    const fallback = shuffle(allOther);
    const options = shuffle([word, ...[...sameType, ...otherSameType, ...fallback].slice(0, 3)]);
    const typeLabel = TYPE_LABELS[word.type] || word.type;
    let answered = false;

    container.innerHTML = `
      <div class="row" style="font-size:12px; color: var(--muted);">
        <span>Soru ${round + 1}/${totalRounds} · 🧩 Cümle Boşluk Doldurma</span>
        <span class="lvl-chip">${wordLevel} · Lückentext</span>
      </div>

      <div class="quiz-word-box">
        <div style="font-size:12px; color:var(--muted); margin-bottom:6px;">Boşluğa anlamca uygun kelimeyi seç:</div>
        <div style="font-size:17px; font-weight:700; line-height:1.5; color:#f8fafc;">"${blankedSentence}"</div>
        <div style="font-size:12px; color:#fde047; margin-top:8px;">💡 İpucu: <strong>${word.turkish}</strong> (${typeLabel})</div>
      </div>

      <div class="quiz-options">
        ${options.map((o) => `
          <button class="opt-btn" data-id="${o.id}">
            <span>${o.article ? `<strong style="color:${ARTICLE_COLORS[o.article]};">${o.article}</strong> ` : ''}${o.german}</span>
          </button>
        `).join('')}
      </div>

      <div id="mg-feedback" class="hidden"></div>
    `;

    container.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const chosenId = btn.dataset.id;
        const chosenWord = options.find((o) => o.id === chosenId);
        const ok = chosenId === word.id;

        const res = store.recordAnswer({
          plotId,
          wordId: word.id,
          isCorrect: ok,
          isReview: mode === 'review'
        });

        if (ok) {
          roundCorrect += 1;
          totalEarned += res.earned;
          SFX.correct();
          speakGerman(word.article ? `${word.article} ${word.german}` : word.german, word.id);
          if (onFloating) onFloating(plotId, `+${res.earned}€`);
        } else {
          SFX.wrong();
        }

        container.querySelectorAll('.opt-btn').forEach((b) => {
          b.disabled = true;
          if (b.dataset.id === word.id) b.classList.add('correct');
          else if (b === btn) b.classList.add('wrong');
        });

        const userLevel = store.getCurrentLevel();
        const etym = getEtymologyExplanation(word, userLevel);
        const verbForms = getVerbForms(word);
        const wrongExplain = (!ok && chosenWord)
          ? `<div style="margin-top:6px; padding:7px 9px; border-radius:8px; background:rgba(239,68,68,0.16); border:1px solid rgba(239,68,68,0.35); font-size:12px; color:#fecaca;">
               <strong>🔎 Neden Yanlış?</strong> Senin seçtiğin <strong>${chosenWord.article ? chosenWord.article + ' ' : ''}${chosenWord.german}</strong> = <em>"${chosenWord.turkish}"</em> demektir ve bu cümlenin bağlamına uymaz. Boşlukta <strong>"${word.turkish}"</strong> anlamını veren <strong>${matchedForm}</strong> (${word.german}) kullanılmalıdır.
             </div>`
          : '';

        const fb = container.querySelector('#mg-feedback');
        fb.className = `feedback-box ${ok ? 'ok' : 'bad'}`;
        fb.innerHTML = `
          <div class="row" style="margin-bottom:6px;">
            <strong style="font-size:14px;">${ok ? `✅ Cümle Tamamlandı! +${res.earned} €` : '❌ Yanlış — Hata Defterine eklendi'}</strong>
            <button id="mg-fb-tts" class="icon-btn" style="width:34px;height:34px;font-size:14px;">🔊</button>
          </div>
          <div style="background:rgba(15,23,42,0.6); padding:10px; border-radius:10px; margin-bottom:8px;">
            <div style="font-size:11px; color:var(--primary); font-weight:700; margin-bottom:3px;">🧩 TAMAMLANMIŞ CÜMLE</div>
            <div style="font-size:14px; line-height:1.45;">"${filledSentence}"</div>
            <div style="font-size:13px; margin-top:5px;">
              ${word.article ? `<span class="art-badge art-${word.article}">${word.article}</span> ` : ''}<strong>${word.german}</strong> = <strong>${word.turkish}</strong>
            </div>
            ${wrongExplain}
            ${verbForms ? `<div style="margin-top:6px; font-size:12px; color:#7dd3fc;">⏱️ Präteritum: <strong>${verbForms.prat}</strong> · Perfekt: <strong>${verbForms.perf}</strong></div>` : ''}
            <div style="margin-top:6px; font-size:12px; color:#c4b5fd;">🧬 ${etym}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:10px;">
            ${options.map((opt) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:5px 8px; border-radius:8px; background:${opt.id === word.id ? 'rgba(34,197,94,0.14)' : opt.id === chosenId ? 'rgba(239,68,68,0.14)' : 'rgba(15,23,42,0.45)'}; font-size:12px;">
                <div>${opt.id === word.id ? '✅' : opt.id === chosenId ? '❌' : '▫️'} ${opt.article ? `<strong>${opt.article}</strong> ` : ''}<strong>${opt.german}</strong> = ${opt.turkish}</div>
                <button class="icon-btn opt-tts" data-id="${opt.id}" data-say="${opt.article ? opt.article + ' ' + opt.german : opt.german}" style="width:28px;height:28px;font-size:11px;flex-shrink:0;">🔊</button>
              </div>
            `).join('')}
          </div>
          <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
        `;
        fb.querySelector('#mg-fb-tts').onclick = () => speakGerman(word.article ? `${word.article} ${word.german}` : word.german, word.id);
        fb.querySelectorAll('.opt-tts').forEach((b) => {
          b.onclick = () => speakGerman(b.dataset.say, b.dataset.id);
        });
        fb.querySelector('#mg-next').onclick = () => { round += 1; renderNext(); };
        requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'end' }));
      };
    });
  }

  // YENİ SORU TİPİ 3: 🔗 4'lü Hızlı Eşleştirme Tahtası (Paar-Match)
  function renderMatchGame() {
    const fresh = activePool.filter((w) => !usedIdsThisSession.has(w.id));
    const source = fresh.length >= 4 ? fresh : activePool;
    if (source.length < 4) return renderChoiceGame('tr_to_de');

    const pairs = shuffle(source).slice(0, 4);
    pairs.forEach((w) => usedIdsThisSession.add(w.id));
    const leftList = shuffle(pairs);
    const rightList = shuffle(pairs);

    const matchedIds = new Set();
    const mistakeLog = [];
    const missedWordIds = new Set();
    let selLeft = null;
    let selRight = null;
    let done = false;

    const wordLevel = (def && def.level) || store.getCurrentLevel();

    container.innerHTML = `
      <div class="row" style="font-size:12px; color: var(--muted);">
        <span>Soru ${round + 1}/${totalRounds} · 🔗 4'lü Hızlı Eşleştirme</span>
        <span class="lvl-chip">${wordLevel} · Paar-Match</span>
      </div>

      <div class="quiz-word-box" style="padding:10px 12px;">
        <div style="font-size:13px; color:#e2e8f0; font-weight:700;">Sol sütundan Almanca kelimeyi, sağdan Türkçe anlamını seç</div>
      </div>

      <div class="match-board">
        <div class="match-col" id="match-left">
          ${leftList.map((w) => `
            <button class="match-tile" data-id="${w.id}">
              ${w.article ? `<span style="color:${ARTICLE_COLORS[w.article]};">${w.article}</span> ` : ''}${w.german}
            </button>
          `).join('')}
        </div>
        <div class="match-col" id="match-right">
          ${rightList.map((w) => `
            <button class="match-tile" data-id="${w.id}">${w.turkish}</button>
          `).join('')}
        </div>
      </div>

      <div id="mg-feedback" class="hidden"></div>
    `;

    function tryPair() {
      if (!selLeft || !selRight || done) return;
      const lid = selLeft.dataset.id;
      const rid = selRight.dataset.id;
      const lBtn = selLeft;
      const rBtn = selRight;
      selLeft = null;
      selRight = null;

      if (lid === rid) {
        matchedIds.add(lid);
        lBtn.classList.remove('selected');
        rBtn.classList.remove('selected');
        lBtn.classList.add('matched');
        rBtn.classList.add('matched');
        lBtn.disabled = true;
        rBtn.disabled = true;
        SFX.correct();
        const w = pairs.find((x) => x.id === lid);
        if (w) speakGerman(w.article ? `${w.article} ${w.german}` : w.german, w.id);

        if (matchedIds.size === pairs.length) {
          done = true;
          const cleanWin = mistakeLog.length === 0;
          const res = store.recordAnswer({
            plotId,
            wordId: pairs[0].id,
            isCorrect: true,
            isReview: mode === 'review'
          });
          // Hata yapılan kelimeleri Hata Defterine işle
          missedWordIds.forEach((wid) => {
            store.recordAnswer({ plotId, wordId: wid, isCorrect: false, isReview: mode === 'review' });
          });

          roundCorrect += 1;
          totalEarned += res.earned;
          if (onFloating) onFloating(plotId, `+${res.earned}€`);

          const userLevel = store.getCurrentLevel();
          const mistakesHtml = mistakeLog.length
            ? `<div style="margin-bottom:8px; padding:8px 10px; border-radius:8px; background:rgba(239,68,68,0.14); border:1px solid rgba(239,68,68,0.35); font-size:12px; color:#fecaca;">
                 <strong>⚠️ Karıştırdığın Eşleşmeler (Hata Defterine Eklendi):</strong>
                 ${mistakeLog.slice(0, 4).map((m) => `<div style="margin-top:4px;">• <strong>${m.left.german}</strong> = <em>${m.left.turkish}</em> (sen "${m.right.turkish}" seçtin; o <strong>${m.right.german}</strong> demektir).</div>`).join('')}
               </div>`
            : '';

          const fb = container.querySelector('#mg-feedback');
          fb.className = `feedback-box ${cleanWin ? 'ok' : 'bad'}`;
          fb.innerHTML = `
            <div style="font-weight:800; margin-bottom:8px;">
              ${cleanWin ? `✅ Kusursuz 4/4 Eşleştirme! (+${res.earned} €)` : `✅ 4/4 Tamamlandı (${mistakeLog.length} hata) · +${res.earned} €`}
            </div>
            ${mistakesHtml}
            <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">
              ${pairs.map((w) => {
                const vf = getVerbForms(w);
                return `
                  <div style="background:rgba(15,23,42,0.55); padding:8px 10px; border-radius:8px; font-size:12px;">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                      <div>
                        ${w.article ? `<span class="art-badge art-${w.article}" style="padding:1px 5px; font-size:10px;">${w.article}</span> ` : ''}
                        <strong>${w.german}</strong> = ${w.turkish}
                      </div>
                      <button class="icon-btn opt-tts" data-id="${w.id}" data-say="${w.article ? w.article + ' ' + w.german : w.german}" style="width:28px;height:28px;font-size:11px;flex-shrink:0;">🔊</button>
                    </div>
                    ${vf ? `<div style="color:#7dd3fc; font-size:11px; margin-top:3px;">⏱️ ${vf.prat} · ${vf.perf}</div>` : ''}
                    <div style="color:#c4b5fd; font-size:11px; margin-top:3px;">🧬 ${getEtymologyExplanation(w, userLevel)}</div>
                  </div>
                `;
              }).join('')}
            </div>
            <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
          `;
          fb.querySelectorAll('.opt-tts').forEach((b) => {
            b.onclick = () => speakGerman(b.dataset.say, b.dataset.id);
          });
          fb.querySelector('#mg-next').onclick = () => { round += 1; renderNext(); };
          requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'end' }));
        }
      } else {
        SFX.wrong();
        const lw = pairs.find((x) => x.id === lid);
        const rw = pairs.find((x) => x.id === rid);
        if (lw && rw) {
          mistakeLog.push({ left: lw, right: rw });
          missedWordIds.add(lw.id);
        }
        lBtn.classList.remove('selected');
        rBtn.classList.remove('selected');
        lBtn.classList.add('wrong-flash');
        rBtn.classList.add('wrong-flash');
        setTimeout(() => {
          lBtn.classList.remove('wrong-flash');
          rBtn.classList.remove('wrong-flash');
        }, 420);
      }
    }

    container.querySelectorAll('#match-left .match-tile').forEach((btn) => {
      btn.onclick = () => {
        if (btn.disabled || done) return;
        container.querySelectorAll('#match-left .match-tile').forEach((b) => b.classList.remove('selected'));
        selLeft = btn;
        btn.classList.add('selected');
        tryPair();
      };
    });
    container.querySelectorAll('#match-right .match-tile').forEach((btn) => {
      btn.onclick = () => {
        if (btn.disabled || done) return;
        container.querySelectorAll('#match-right .match-tile').forEach((b) => b.classList.remove('selected'));
        selRight = btn;
        btn.classList.add('selected');
        tryPair();
      };
    });
  }

  // YENİ SORU TİPİ 4: ⏱️ Fiil Zamanı Düellosu (Perfekt / Präteritum — A2 ve üstü)
  function renderVerbTenseGame() {
    const verbPool = activePool.filter((w) => ['verb', 'reflexive', 'prep_verb'].includes(w.type) && getVerbForms(w));
    const word = verbPool.length ? pickWeightedFromList(verbPool, store.state.wordStats, usedIdsThisSession) : null;
    if (!word) return renderClozeGame();
    usedIdsThisSession.add(word.id);

    const forms = getVerbForms(word);
    const askPerfekt = Math.random() < 0.65;
    const correctAns = askPerfekt ? forms.perf : forms.prat;
    const cleanVerb = word.german.replace(/\s*\(.*?\)/g, '').trim();
    const baseNoSich = cleanVerb.replace(/^sich\s+/, '').split(/\s+/)[0].toLowerCase();

    // Gerçekçi gramer çeldiricileri üret (hat<->ist değişimi, yanlış -t/-en sonu, yanlış ge- ekleme)
    const distractorSet = new Set();
    if (askPerfekt) {
      // 1. Yardımcı fiil tuzağı: hat <-> ist
      if (correctAns.startsWith('hat ')) distractorSet.add(correctAns.replace(/^hat /, 'ist '));
      else if (correctAns.startsWith('ist ')) distractorSet.add(correctAns.replace(/^ist /, 'hat '));

      // 2. Partizip II son eki tuzağı (-en <-> -t)
      if (correctAns.endsWith('en')) distractorSet.add(correctAns.slice(0, -2) + 't');
      else if (correctAns.endsWith('t')) distractorSet.add(correctAns.slice(0, -1) + 'en');

      // 3. ge- ön eki tuzağı
      const parts = correctAns.split(' ');
      const last = parts[parts.length - 1];
      if (last.startsWith('ge')) {
        distractorSet.add([...parts.slice(0, -1), last.slice(2)].join(' '));
      } else {
        distractorSet.add([...parts.slice(0, -1), `ge${baseNoSich.replace(/en$/, 't')}`].join(' '));
      }
      // 4. Yedek düzenli çekim
      distractorSet.add(`hat ge${baseNoSich.replace(/en$/, 't')}`);
      distractorSet.add(`ist ge${baseNoSich.replace(/en$/, 'en')}`);
    } else {
      // Präteritum çeldiricileri
      const stem = baseNoSich.replace(/en$/, '');
      if (correctAns.includes(' ')) {
        const [vPart, pPart] = correctAns.split(' ');
        distractorSet.add(`${pPart}${vPart}`); // ayrılmamış hata (ör. abfuhr)
        distractorSet.add(`${stem}te`);
        distractorSet.add(`${vPart}te ${pPart}`);
      } else {
        distractorSet.add(`${stem}te`);
        distractorSet.add(`ge${stem}te`);
        distractorSet.add(`${stem}et`);
      }
      distractorSet.add(`${stem}en`);
      distractorSet.add(`hat ${stem}t`);
    }

    distractorSet.delete(correctAns);
    const distractors = shuffle([...distractorSet].filter((x) => x && x !== correctAns)).slice(0, 3);
    if (distractors.length < 3) return renderClozeGame();

    const options = shuffle([correctAns, ...distractors]);
    const wordLevel = (def && def.level) || word.level || store.getCurrentLevel();
    let answered = false;

    container.innerHTML = `
      <div class="row" style="font-size:12px; color: var(--muted);">
        <span>Soru ${round + 1}/${totalRounds} · ⏱️ Fiil Zamanı (${askPerfekt ? 'Perfekt' : 'Präteritum'})</span>
        <span class="lvl-chip">${wordLevel} · Grammatik</span>
      </div>

      <div class="quiz-word-box">
        <div class="row" style="justify-content:center; gap:8px;">
          <span class="lvl-chip">${askPerfekt ? 'Perfekt (er/sie ...)' : 'Präteritum (er/sie ...)'}</span>
          <button id="mg-vt-tts" class="icon-btn" style="width:34px;height:34px;font-size:15px;">🔊</button>
        </div>
        <div class="quiz-word">${word.german}</div>
        <div style="font-size:13px; color:#fde047;">Anlamı: <strong>${word.turkish}</strong></div>
        <div style="font-size:12px; color:var(--muted); margin-top:4px;">Bu fiilin doğru <strong>${askPerfekt ? 'Perfekt' : 'Präteritum'}</strong> çekimi hangisidir?</div>
      </div>

      <div class="quiz-options">
        ${options.map((opt) => `
          <button class="opt-btn" data-val="${opt}"><span>${opt}</span></button>
        `).join('')}
      </div>

      <div id="mg-feedback" class="hidden"></div>
    `;

    container.querySelector('#mg-vt-tts').onclick = () => speakGerman(word.german, word.id);

    container.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const picked = btn.dataset.val;
        const ok = picked === correctAns;

        const res = store.recordAnswer({
          plotId,
          wordId: word.id,
          isCorrect: ok,
          isReview: mode === 'review'
        });

        if (ok) {
          roundCorrect += 1;
          totalEarned += res.earned;
          SFX.correct();
          speakGerman(word.german, word.id);
          if (onFloating) onFloating(plotId, `+${res.earned}€`);
        } else {
          SFX.wrong();
        }

        container.querySelectorAll('.opt-btn').forEach((b) => {
          b.disabled = true;
          if (b.dataset.val === correctAns) b.classList.add('correct');
          else if (b === btn) b.classList.add('wrong');
        });

        // Ayrıntılı gramer kuralı açıklaması
        const rules = [];
        if (forms.perf.startsWith('ist ')) {
          rules.push('• <strong>sein yardımcı fiili:</strong> Hareket, yön veya durum değişikliği bildirdiği için Perfekt\'te <strong>"ist"</strong> (sein) ile kurulur.');
        } else if (word.type === 'reflexive' || cleanVerb.startsWith('sich ')) {
          rules.push('• <strong>Dönüşlü fiil kuralı:</strong> Tüm <em>sich</em>\'li dönüşlü fiiller Perfekt\'te istisnasız <strong>"hat"</strong> (haben) alır!');
        } else {
          rules.push('• <strong>haben yardımcı fiili:</strong> Bu fiil Perfekt\'te <strong>"hat"</strong> (haben) ile kurulur.');
        }
        if (forms.prat.includes(' ') && !forms.prat.includes('sich')) {
          rules.push('• <strong>Ayrılabilen ön ek (trennbar):</strong> Präteritum\'da ön ek cümle sonuna gider, Perfekt\'te ise <strong>-ge-</strong> ön ek ile kök arasına girer.');
        } else if (baseNoSich.endsWith('ieren') || /^(be|ver|er|ent|emp|ge|zer)/.test(baseNoSich)) {
          rules.push('• <strong>ge- almaz:</strong> Ayrılmaz ön ekli (be-/ver-/er-/ge-/ent-...) veya <em>-ieren</em> ile biten fiiller Partizip II\'de başına ikinci bir <strong>ge-</strong> ALMAZ.');
        }

        const userLevel = store.getCurrentLevel();
        const fb = container.querySelector('#mg-feedback');
        fb.className = `feedback-box ${ok ? 'ok' : 'bad'}`;
        fb.innerHTML = `
          <div class="row" style="margin-bottom:6px;">
            <strong style="font-size:14px;">${ok ? `✅ Gramer Doğru! +${res.earned} €` : '❌ Yanlış Çekim — Kuralı İncele'}</strong>
            <button id="mg-fb-tts" class="icon-btn" style="width:34px;height:34px;font-size:14px;">🔊</button>
          </div>
          <div style="background:rgba(15,23,42,0.6); padding:10px; border-radius:10px; margin-bottom:10px; font-size:12px; line-height:1.5;">
            <div style="font-size:14px; margin-bottom:6px;">
              <strong>${word.german}</strong> (${word.turkish})<br/>
              <span style="color:#7dd3fc;">Präteritum: <strong>${forms.prat}</strong> · Perfekt: <strong>${forms.perf}</strong></span>
            </div>
            ${!ok ? `<div style="padding:6px 8px; border-radius:8px; background:rgba(239,68,68,0.16); border:1px solid rgba(239,68,68,0.35); color:#fecaca; margin-bottom:6px;">Senin seçimin: <strong>"${picked}"</strong> yerine doğru biçim <strong>"${correctAns}"</strong> olmalıdır.</div>` : ''}
            <div style="color:#e2e8f0;">${rules.join('<br/>')}</div>
            <div style="color:#c4b5fd; margin-top:6px;">🧬 ${getEtymologyExplanation(word, userLevel)}</div>
            <div style="color:#cbd5e1; margin-top:5px;"><em>Örnek:</em> "${word.example}"</div>
          </div>
          <button id="mg-next" class="btn btn-primary btn-full">Anladım, Devam Et →</button>
        `;
        fb.querySelector('#mg-fb-tts').onclick = () => speakGerman(word.german, word.id);
        fb.querySelector('#mg-next').onclick = () => { round += 1; renderNext(); };
        requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'end' }));
      };
    });
  }

  renderNext();
}
