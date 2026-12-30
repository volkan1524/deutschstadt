// DeutschStadt — Ana Uygulama Kontrolcüsü

import { BUILDINGS, CITY_PLOTS, LEVEL_ORDER, LEVEL_REQS, getBuildingDef } from './data.js';
import { GameStore } from './state.js';
import { CityRenderer } from './cityRenderer.js';
import { renderMiniGameSession } from './minigames.js';
import { renderHangmanGame } from './hangman.js';
import { pollAdminCommands, syncPlayerToCloud } from './cloud.js';
import {
  SFX,
  getActiveGermanVoiceLabel,
  getMusicVolume,
  getSfxVolume,
  isMusicEnabled,
  isSoundEnabled,
  pauseMusic,
  playMusicTrack,
  resumeMusic,
  setMusicEnabled,
  setMusicVolume,
  setSfxVolume,
  setSoundEnabled,
  speakGerman
} from './audio.js';

const store = new GameStore();
setSoundEnabled(store.state.sound);
setMusicEnabled(store.state.music !== false);
setMusicVolume(typeof store.state.musicVolume === 'number' ? store.state.musicVolume : 0.34);
setSfxVolume(typeof store.state.sfxVolume === 'number' ? store.state.sfxVolume : 1.0);

// Register PWA Service Worker (when served over http/https)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// DOM Refs
const canvas = document.getElementById('city-canvas');
const hudMoney = document.getElementById('hud-money');
const hudRate = document.getElementById('hud-rate');
const hudLevel = document.getElementById('hud-level');
const hudWords = document.getElementById('hud-words');
const boostPill = document.getElementById('boost-pill');
const boostTimer = document.getElementById('boost-timer');
const questBadge = document.getElementById('quest-badge');
const weakBadge = document.getElementById('weak-badge');
const btnSound = document.getElementById('btn-sound');
const btnPause = document.getElementById('btn-pause');
const pauseBanner = document.getElementById('pause-banner');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalBody = document.getElementById('modal-body');
const toastContainer = document.getElementById('toast-container');

function showToast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

let modalActive = false;

function openModal(title, subtitle = '') {
  modalTitle.textContent = title;
  modalSubtitle.textContent = subtitle;
  modalBody.innerHTML = '';
  modalBackdrop.classList.remove('hidden');
  modalActive = true;
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalBody.innerHTML = '';
  modalActive = false;
  if (store.state.playerName) syncPlayerToCloud(store, { force: true });
  if (!store.paused) {
    playMusicTrack(store.isBoostActive() ? 'boost' : 'city');
  }
}

// İlk dokunuşta/tıklamada arka plan müziğini başlat (iOS Safari gereksinimi)
document.addEventListener('pointerdown', () => {
  if (!store.paused && isMusicEnabled()) {
    playMusicTrack(store.isBoostActive() ? 'boost' : 'city');
  }
}, { once: true });

document.getElementById('modal-close').onclick = closeModal;
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

const renderer = new CityRenderer(canvas, store, (plotId) => {
  const inst = store.state.placed[plotId];
  if (inst) {
    openBuildingInspector(plotId);
  } else {
    openBuildMenu(plotId);
  }
});

// HUD Updater
function updateHUD() {
  hudMoney.textContent = Math.floor(store.state.money).toLocaleString('tr-TR');
  const rate = store.getTotalPassiveRate();
  hudRate.textContent = `+${rate}/sn`;
  hudLevel.textContent = store.getCurrentLevel();
  hudWords.textContent = `${store.getMasteredWordCount()} kelime`;
  const anyAudioOn = (isSoundEnabled() && getSfxVolume() > 0) || (isMusicEnabled() && getMusicVolume() > 0);
  btnSound.textContent = anyAudioOn ? '🔊' : '🔇';
  btnSound.classList.toggle('off', !anyAudioOn);
  btnSound.setAttribute('aria-label', 'Ses ve Müzik Ayarları');
  btnPause.textContent = store.paused ? '▶' : '⏸';
  btnPause.setAttribute('aria-label', store.paused ? 'Oyunu Devam Ettir' : 'Oyunu Duraklat');
  pauseBanner.classList.toggle('hidden', !store.paused);

  if (store.isBoostActive()) {
    boostPill.classList.remove('hidden');
    boostTimer.textContent = `${store.getBoostRemainingSec()}s`;
  } else {
    boostPill.classList.add('hidden');
  }

  const readyQuests = store.getQuestStatus().filter((q) => q.ready).length;
  questBadge.textContent = readyQuests;
  questBadge.classList.toggle('hidden', readyQuests === 0);

  const weakCount = store.getWeakWords().length;
  weakBadge.textContent = weakCount;
  weakBadge.classList.toggle('hidden', weakCount === 0);
}

store.subscribe(updateHUD);
updateHUD();

if (store.offlineEarnings > 0) {
  showToast(`🌙 Sen yokken müdürlerin (en fazla 2 dk) +${store.offlineEarnings} € kazandı!`);
}

// Arka plan sekme koruması: Sekme arka plandayken en fazla 2 dk (120 sn) üretim sürer, sonra donar
let hiddenSince = document.hidden ? Date.now() : null;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenSince = Date.now();
  } else {
    hiddenSince = null;
  }
});

// İlk açılışta takma ad yoksa tek kutuluk basit isim ekranı (mail/şifre yok!)
function openNicknamePrompt(canCancel = false) {
  openModal('👋 DeutschStadt\'a Hoş Geldin!', 'Mail veya şifre gerekmez — sadece bir takma ad seç.');
  modalBody.innerHTML = `
    <div class="card">
      <label for="nick-input" style="display:block; font-size:12px; color:var(--muted); margin-bottom:6px;">Takma Adın</label>
      <input id="nick-input" type="text" maxlength="24" placeholder="Örn: Volkan, Zeynep..." value="${(store.state.playerName || '').replace(/"/g, '&quot;')}" style="width:100%; padding:11px 12px; border-radius:10px; border:1px solid rgba(148,163,184,0.35); background:rgba(15,23,42,0.7); color:#f8fafc; font-size:15px;" />
      <div id="nick-err" class="hidden" style="color:#fca5a5; font-size:12px; margin-top:6px;">Lütfen en az 2 harfli bir takma ad yaz.</div>
    </div>
    <button id="nick-save-btn" class="btn btn-primary btn-full">Kaydet ve Devam Et</button>
    ${canCancel ? '<button id="nick-cancel-btn" class="btn btn-ghost btn-full">Vazgeç</button>' : ''}
  `;
  const inp = modalBody.querySelector('#nick-input');
  const err = modalBody.querySelector('#nick-err');
  const saveNick = () => {
    const val = inp.value.trim();
    if (val.length < 2) {
      err.classList.remove('hidden');
      return;
    }
    store.state.playerName = val.slice(0, 24);
    store.notify();
    syncPlayerToCloud(store, { force: true });
    showToast(`👋 Hoş geldin, ${store.state.playerName}!`);
    closeModal();
  };
  modalBody.querySelector('#nick-save-btn').onclick = saveNick;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveNick(); });
  const cancelBtn = modalBody.querySelector('#nick-cancel-btn');
  if (cancelBtn) cancelBtn.onclick = () => openStatsModal();
  setTimeout(() => inp.focus(), 80);
}

if (!store.state.playerName) {
  setTimeout(() => openNicknamePrompt(false), 350);
} else {
  syncPlayerToCloud(store, { force: true });
}

function showAdminMessage({ message, position = 'center', moneyNote = '' }) {
  if (!message && !moneyNote) return;
  SFX.boost();

  const safeMsg = (message || '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const safeMoney = (moneyNote || '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  if (position === 'center') {
    const ov = document.createElement('div');
    ov.className = 'admin-msg-overlay';
    ov.innerHTML = `
      <div class="admin-msg-card">
        <div style="font-size:28px; margin-bottom:6px;">📢</div>
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:#fbbf24; font-weight:800;">Yönetici Mesajı</div>
        ${safeMsg ? `<div style="font-size:16px; font-weight:700; margin:10px 0; line-height:1.45;">${safeMsg}</div>` : ''}
        ${safeMoney ? `<div style="display:inline-block; margin:6px 0 12px; padding:6px 12px; border-radius:999px; background:rgba(34,197,94,0.18); border:1px solid rgba(34,197,94,0.45); color:#86efac; font-weight:800; font-size:13px;">💰 ${safeMoney}</div>` : ''}
        <button class="btn btn-primary btn-full" style="margin-top:8px;">Tamam</button>
      </div>
    `;
    const close = () => ov.remove();
    ov.querySelector('button').onclick = close;
    ov.onclick = (e) => { if (e.target === ov) close(); };
    document.body.appendChild(ov);
    return;
  }

  const banner = document.createElement('div');
  banner.className = `admin-msg-banner ${position === 'bottom' ? 'pos-bottom' : 'pos-top'}`;
  banner.innerHTML = `
    <div style="text-align:left; flex:1;">
      <div style="font-size:11px; color:#fbbf24; font-weight:800;">📢 Yönetici Mesajı ${safeMoney ? `· 💰 ${safeMoney}` : ''}</div>
      ${safeMsg ? `<div style="font-size:14px; font-weight:600; margin-top:3px; line-height:1.35;">${safeMsg}</div>` : ''}
    </div>
    <button class="icon-btn" style="width:30px; height:30px; font-size:13px; flex-shrink:0;">✕</button>
  `;
  const close = () => banner.remove();
  banner.querySelector('button').onclick = close;
  document.body.appendChild(banner);
  setTimeout(close, 9000);
}

// Her 45 saniyede bir aktif oyuncuyu sessizce Firebase'e senkronize et
setInterval(() => {
  if (!document.hidden && !store.paused && store.state.playerName) {
    syncPlayerToCloud(store);
  }
}, 45000);

// Her 8 saniyede bir yöneticiden gelen para/mesaj komutlarını kontrol et
setTimeout(() => pollAdminCommands(store, showAdminMessage), 1200);
setInterval(() => {
  if (!document.hidden) {
    pollAdminCommands(store, showAdminMessage);
  }
}, 8000);

// 1-second Economy & Decay Simulation Loop (modal açıkken verim düşmesi otomatik donar!)
setInterval(() => {
  if (document.hidden && hiddenSince && (Date.now() - hiddenSince >= 120000)) {
    return;
  }
  const events = store.tick(1, { freezeDecay: modalActive });
  events.forEach((ev) => renderer.spawnFloatingText(ev.plotId, ev.text));
}, 1000);

// Zoom & Top Controls
document.getElementById('btn-zoom-in').onclick = () => renderer.zoomBy(1.2);
document.getElementById('btn-zoom-out').onclick = () => renderer.zoomBy(0.84);
document.getElementById('btn-center').onclick = () => renderer.centerCamera();
btnSound.onclick = () => openAudioSettingsModal();
function togglePauseAction() {
  const isNowPaused = store.togglePause();
  if (isNowPaused) {
    pauseMusic();
  } else {
    resumeMusic();
  }
}
btnPause.onclick = togglePauseAction;
document.getElementById('btn-resume-inline').onclick = togglePauseAction;

// Bottom Nav
document.getElementById('nav-build').onclick = () => {
  const empty = CITY_PLOTS.find((p) => !store.state.placed[p.id]);
  if (!empty) return showToast('Tüm parseller dolu! Mevcut binalarını yükseltebilirsin.');
  openBuildMenu(empty.id);
};

document.getElementById('nav-quests').onclick = () => openQuestsModal();

document.getElementById('nav-hangman').onclick = () => {
  if (!store.hasHangmanBuilding()) {
    showToast('Önce şehrine "das Rätselhaus" (Adam Asmaca Kulesi) inşa etmelisin!');
    const empty = CITY_PLOTS.find((p) => !store.state.placed[p.id]);
    if (empty) openBuildMenu(empty.id);
    return;
  }
  openHangmanModal();
};

document.getElementById('nav-vocab').onclick = () => openWeakWordsModal();
document.getElementById('btn-stats').onclick = () => openStatsModal();

// 1. Build Drawer
function openBuildMenu(plotId) {
  const built = store.getBuiltBuildingIds();
  openModal('Yeni Bina İnşa Et', `Seçili Parsel: ${plotId.toUpperCase()} · Bakiye: ${Math.floor(store.state.money).toLocaleString('tr-TR')} €`);

  const available = BUILDINGS
    .filter((b) => !built.has(b.id))
    .sort((a, b) => {
      const aUnlocked = store.canBuildLevel(a.level) ? 0 : 1;
      const bUnlocked = store.canBuildLevel(b.level) ? 0 : 1;
      if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
      const aLvl = LEVEL_ORDER.indexOf(a.level);
      const bLvl = LEVEL_ORDER.indexOf(b.level);
      if (aLvl !== bLvl) return aLvl - bLvl;
      return a.buildCost - b.buildCost;
    });
  if (!available.length) {
    modalBody.innerHTML = `<div class="card">Tüm binalar inşa edildi! Tebrikler 🎉</div>`;
    return;
  }

  available.forEach((b) => {
    const levelUnlocked = store.canBuildLevel(b.level);
    const canAfford = store.state.money >= b.buildCost;
    const req = LEVEL_REQS[b.level];
    const card = document.createElement('div');
    card.className = 'card';
    if (!levelUnlocked) card.style.opacity = '0.68';
    card.innerHTML = `
      <div class="row">
        <div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="art-badge art-${b.article}">${b.article}</span>
            <strong>${b.name}</strong>
            <span class="lvl-chip">${b.level}</span>
            ${b.isHangman ? '<span class="lvl-chip" style="color:#fde047;border-color:#fde047;">Özel Bina</span>' : ''}
            ${!levelUnlocked ? `<span class="lvl-chip" style="color:#fca5a5;border-color:#ef4444;">🔒 ${b.level} Kilitli</span>` : ''}
          </div>
          <div style="font-size:12px; color:var(--muted); margin-top:4px;">${b.theme}</div>
          <div style="font-size:11px; color:${levelUnlocked ? '#86efac' : '#fde047'}; margin-top:3px;">
            ${!levelUnlocked
              ? (() => {
                  const c = store.getLevelCompletion(req.prevLevel);
                  return `Açmak için (${req.prevLevel}): ${c.builtCount}/${c.reqBuildings} bina · ${c.themedDone}/${c.reqThemed} tema turu · ${Math.min(c.mixedDone, c.reqMixed)}/${c.reqMixed} karışık tur`;
                })()
              : (b.isHangman ? 'Seviyene göre Adam Asmaca + 2x Gelir Boost' : `Çalışma: +${b.workReward}€ · Müdür Pasif: +${b.basePassive}€/sn`)}
          </div>
        </div>
        <button class="btn ${levelUnlocked && canAfford ? 'btn-primary' : 'btn-ghost'}" ${levelUnlocked && canAfford ? '' : 'disabled'} style="white-space:nowrap;">
          ${levelUnlocked ? `${b.buildCost.toLocaleString('tr-TR')} €` : `🔒 ${b.buildCost.toLocaleString('tr-TR')} €`}
        </button>
      </div>
    `;
    card.querySelector('button').onclick = () => {
      const res = store.buildOnPlot(plotId, b.id);
      if (res.ok) {
        SFX.build();
        renderer.spawnFloatingText(plotId, `+ ${b.name}`, '#38bdf8');
        showToast(`${b.article} ${b.name} inşa edildi! (${b.level})`);
        closeModal();
      } else {
        showToast(res.msg);
      }
    };
    modalBody.appendChild(card);
  });
}

// 2. Building Inspector (Work / Review / Manager / Upgrade)
function openBuildingInspector(plotId) {
  const inst = store.state.placed[plotId];
  const def = getBuildingDef(inst.buildingId);
  if (!def) return;

  if (def.isHangman) {
    openHangmanModal();
    return;
  }

  const passiveRate = store.getBuildingPassiveRate(inst);
  const upgCost = store.getUpgradeCost(inst);
  const eff = Math.round(inst.efficiency);
  const needsReview = inst.hasManager && eff < 85;
  const subMult = store.getSubLevelMultiplier(def.level);
  const userLevel = store.getCurrentLevel();
  const themeDoneCount = (store.state.themeRoundsByBuilding || {})[def.id] || 0;
  const lvlComp = store.getLevelCompletion(def.level);

  openModal(`${def.article} ${def.name} (Lv.${inst.tier})`, `${def.level} · ${def.theme}`);

  modalBody.innerHTML = `
    ${subMult < 1 ? `
      <div class="feedback-box" style="background:rgba(245,158,11,0.16); border-color:rgba(245,158,11,0.5); font-size:12px;">
        ⚠️ <strong>Alt Seviye Yorgunluğu (${def.level} &lt; ${userLevel}):</strong> Manuel kazanç <strong>%${Math.round(subMult * 100)}</strong>. Tam kazanç için <strong>${userLevel}</strong> binalarında çalış! <em>(Müdür tekrarında ceza uygulanmaz.)</em>
      </div>
    ` : ''}
    <div class="card">
      <div class="row" style="margin-bottom:8px;">
        <span style="font-size:13px; color:var(--muted);">Bina Ustalığı</span>
        <strong>${inst.mastery} doğru · ${themeDoneCount >= 1 ? '<span style="color:#86efac;">✓ Tema turu</span>' : '<span style="color:#fde047;">⏳ Tema turu</span>'}</strong>
      </div>
      <div class="row" style="margin-bottom:8px;">
        <span style="font-size:13px; color:var(--muted);">${def.level} Karışık Turları</span>
        <strong style="color:${lvlComp.mixedDone >= lvlComp.reqMixed ? '#86efac' : '#fde047'};">${Math.min(lvlComp.mixedDone, lvlComp.reqMixed)}/${lvlComp.reqMixed} tur</strong>
      </div>
      <div class="row" style="margin-bottom:8px;">
        <span style="font-size:13px; color:var(--muted);">Pasif Gelir</span>
        <strong style="color:#86efac;">${inst.hasManager ? `+${passiveRate} €/sn` : 'Müdür gerekli'}</strong>
      </div>
      ${inst.hasManager ? `
        <div class="row" style="margin-bottom:6px; font-size:12px;">
          <span>👔 Müdür Verimliliği</span>
          <strong style="color:${eff < 45 ? 'var(--danger)' : 'var(--success)'};">%${eff}</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${eff}%; background:${eff >= 60 ? 'var(--success)' : eff >= 35 ? 'var(--warn)' : 'var(--danger)'};"></div>
        </div>
        ${eff < 60 ? '<div style="font-size:12px; color:#fca5a5; margin-top:6px;">⚠️ Verim düştü! Tekrar turu çözerek %100\'e çıkar.</div>' : ''}
      ` : ''}
    </div>

    <button id="act-work" class="btn ${needsReview ? 'btn-warn' : 'btn-primary'} btn-full">
      ${needsReview ? '⚡ Tekrar Turu Yap (Verimi %100 Yenile)' : '🧠 Bina Temasıyla Çalış'}
    </button>

    <button id="act-mixed" class="btn btn-ghost btn-full">
      🔀 Binadan Bağımsız Karışık ${def.level} Çalışması
    </button>

    ${!inst.hasManager ? `
      <button id="act-manager" class="btn btn-success btn-full" ${(store.state.money < def.managerCost || inst.mastery < def.managerMinMastery) ? 'disabled' : ''}>
        👔 Müdür Kirala (${def.managerCost.toLocaleString('tr-TR')} € · Min ${def.managerMinMastery} ustalık)
      </button>
    ` : ''}

    ${inst.tier < 3 ? `
      <button id="act-upgrade" class="btn btn-ghost btn-full" ${store.state.money < upgCost ? 'disabled' : ''}>
        ⬆️ Binayı Yükselt Lv.${inst.tier + 1} (${upgCost.toLocaleString('tr-TR')} € · Yeni Mimari & +65% Gelir)
      </button>
    ` : `<div class="card" style="text-align:center; font-size:12px; color:var(--gold);">⭐ Maksimum Mimari Seviye (Lv.3)</div>`}
  `;

  modalBody.querySelector('#act-work').onclick = () => {
    if (!store.paused) playMusicTrack('quiz');
    openModal(`${def.article} ${def.name} — ${needsReview ? 'Verim Tekrarı' : 'Kelime Çalışması'}`, def.theme);
    renderMiniGameSession({
      container: modalBody,
      store,
      plotId,
      mode: needsReview ? 'review' : 'work',
      onFloating: (pid, txt) => renderer.spawnFloatingText(pid, txt),
      onComplete: () => closeModal()
    });
  };

  modalBody.querySelector('#act-mixed').onclick = () => {
    if (!store.paused) playMusicTrack('quiz');
    openModal(`🔀 Karışık ${def.level} Çalışması`, `Tüm ${def.level} binalarından karma kelimeler (binadan bağımsız)`);
    renderMiniGameSession({
      container: modalBody,
      store,
      plotId,
      mode: 'mixed',
      onFloating: (pid, txt) => renderer.spawnFloatingText(pid, txt),
      onComplete: () => closeModal()
    });
  };

  const mgrBtn = modalBody.querySelector('#act-manager');
  if (mgrBtn) {
    mgrBtn.onclick = () => {
      const res = store.hireManager(plotId);
      if (res.ok) {
        SFX.boost();
        showToast(`👔 ${def.name} için müdür atandı! Pasif gelir başladı.`);
        openBuildingInspector(plotId);
      } else {
        showToast(res.msg);
      }
    };
  }

  const upgBtn = modalBody.querySelector('#act-upgrade');
  if (upgBtn) {
    upgBtn.onclick = () => {
      const res = store.upgradeBuilding(plotId);
      if (res.ok) {
        SFX.build();
        renderer.spawnFloatingText(plotId, `⬆️ Lv.${res.tier}!`, '#38bdf8');
        showToast(`${def.name} Lv.${res.tier} seviyesine yükseldi!`);
        openBuildingInspector(plotId);
      } else {
        showToast(res.msg);
      }
    };
  }
}

// 3. Hangman Modal
function openHangmanModal() {
  if (!store.paused) playMusicTrack('quiz');
  openModal('🏛️ das Rätselhaus — Adam Asmaca', 'Yanlış harf bastıkça ödül azalır! Kusursuz = %100 + 60sn 2x Boost');
  renderHangmanGame({
    container: modalBody,
    store,
    onClose: closeModal,
    onFloating: (_, txt) => {
      const plot = CITY_PLOTS.find((p) => store.state.placed[p.id]?.buildingId === 'raetselhaus');
      if (plot) renderer.spawnFloatingText(plot.id, txt, '#f59e0b');
    }
  });
}

// 4. Quests Modal
function openQuestsModal() {
  openModal('🎯 Belediye Görevleri', 'Görevleri tamamla, ekstra inşaat nakiti kazan.');
  const quests = store.getQuestStatus();
  quests.forEach((q) => {
    const card = document.createElement('div');
    card.className = 'card';
    const pct = Math.round((q.current / q.target) * 100);
    card.innerHTML = `
      <div class="row" style="margin-bottom:6px;">
        <strong style="font-size:13px;">${q.title}</strong>
        <span style="font-size:12px; color:var(--gold); font-weight:800;">+${q.reward} €</span>
      </div>
      <div class="progress-track" style="margin-bottom:8px;">
        <div class="progress-fill" style="width:${pct}%; background:${q.claimed ? '#64748b' : 'var(--success)'};"></div>
      </div>
      <div class="row" style="font-size:12px; color:var(--muted);">
        <span>İlerleme: ${q.metric === 'levelIndex' ? `${LEVEL_ORDER[store.getCurrentLevelIndex()]} → ${LEVEL_ORDER[q.target]}` : `${q.current}/${q.target}`}</span>
        ${q.claimed
          ? '<span>✅ Alındı</span>'
          : q.ready
            ? `<button class="btn btn-success" style="min-height:36px; padding:6px 12px; font-size:12px;">Ödülü Al</button>`
            : '<span>Devam ediyor</span>'}
      </div>
    `;
    const claimBtn = card.querySelector('button');
    if (claimBtn) {
      claimBtn.onclick = () => {
        const res = store.claimQuest(q.id);
        if (res.ok) {
          SFX.coin();
          showToast(`🎯 Görev ödülü alındı: +${res.reward} €!`);
          openQuestsModal();
        }
      };
    }
    modalBody.appendChild(card);
  });
}

// 5. Weak Words (Hata Defteri)
function openWeakWordsModal() {
  const weak = store.getWeakWords();
  openModal('📚 Hata Defteri (Akıllı Tekrar)', 'Yanlış yaptığın kelimeler müdür tekrarlarında öncelikli sorulur.');

  if (!weak.length) {
    modalBody.innerHTML = `
      <div class="card" style="text-align:center;">
        <div style="font-size:32px;">✨</div>
        <p style="margin:8px 0 0; font-size:13px; color:var(--muted);">Şu an zayıf kelimen yok! Harika gidiyorsun.</p>
      </div>
    `;
    return;
  }

  const practiceBtn = document.createElement('button');
  practiceBtn.className = 'btn btn-warn btn-full';
  practiceBtn.textContent = `⚡ Hataları Çalış (${weak.length} kelime)`;
  practiceBtn.onclick = () => {
    if (!store.paused) playMusicTrack('quiz');
    openModal('⚡ Hata Defteri — Akıllı Tekrar', 'Yanlış yaptığın kelimeleri tekrar et ve listeden temizle!');
    renderMiniGameSession({
      container: modalBody,
      store,
      plotId: null,
      mode: 'weak',
      onFloating: (_, txt) => renderer.spawnFloatingText('p0', txt),
      onComplete: () => openWeakWordsModal()
    });
  };
  modalBody.appendChild(practiceBtn);

  weak.forEach((w) => {
    const card = document.createElement('div');
    card.className = 'card row';
    card.innerHTML = `
      <div>
        <div>
          ${w.article ? `<span class="art-badge art-${w.article}">${w.article}</span> ` : ''}
          <strong>${w.german}</strong>
          <span class="lvl-chip" style="margin-left:4px;">${w.level}</span>
        </div>
        <div style="font-size:12px; color:var(--muted); margin-top:3px;">${w.turkish} · <em>${w.buildingName}</em></div>
      </div>
      <button class="icon-btn" style="width:40px;height:40px;" title="Dinle">🔊</button>
    `;
    card.querySelector('button').onclick = () => speakGerman(w.article ? `${w.article} ${w.german}` : w.german);
    modalBody.appendChild(card);
  });
}

// 6. Audio Settings Modal (Hoparlör simgesi)
function openAudioSettingsModal() {
  const musicOn = isMusicEnabled();
  const soundOn = isSoundEnabled();
  const musicPct = Math.round(getMusicVolume() * 100);
  const sfxPct = Math.round(getSfxVolume() * 100);

  openModal('🔊 Ses & Müzik Ayarları', 'Müzik kapatılınca başa sarmaz, kaldığı yerden devam eder.');
  modalBody.innerHTML = `
    <div class="card" style="font-size:13px;">
      <div class="row" style="margin-bottom:10px;">
        <strong>🎵 Arka Plan Müziği</strong>
        <button id="aud-music-toggle" class="btn ${musicOn ? 'btn-primary' : 'btn-ghost'}" style="min-height:34px; padding:4px 14px; font-size:12px;">
          ${musicOn ? 'Açık' : 'Kapalı'}
        </button>
      </div>
      <div class="row" style="font-size:12px; color:var(--muted); margin-bottom:6px;">
        <span>Müzik Ses Seviyesi</span>
        <strong id="aud-music-pct" style="color:var(--primary);">%${musicPct}</strong>
      </div>
      <input id="aud-music-slider" type="range" min="0" max="100" value="${musicPct}" style="width:100%; accent-color:var(--primary); cursor:pointer;" />
    </div>

    <div class="card" style="font-size:13px;">
      <div class="row" style="margin-bottom:10px;">
        <strong>🔊 Efektler &amp; Almanca Telaffuz</strong>
        <button id="aud-sfx-toggle" class="btn ${soundOn ? 'btn-primary' : 'btn-ghost'}" style="min-height:34px; padding:4px 14px; font-size:12px;">
          ${soundOn ? 'Açık' : 'Kapalı'}
        </button>
      </div>
      <div class="row" style="font-size:12px; color:var(--muted); margin-bottom:6px;">
        <span>Efekt &amp; Konuşma Seviyesi</span>
        <strong id="aud-sfx-pct" style="color:var(--primary);">%${sfxPct}</strong>
      </div>
      <input id="aud-sfx-slider" type="range" min="0" max="100" value="${sfxPct}" style="width:100%; accent-color:var(--primary); cursor:pointer;" />
      <div style="font-size:11px; color:var(--muted); margin-top:8px;">🎙️ Almanca Ses Motoru: <strong style="color:#cbd5e1;">${getActiveGermanVoiceLabel()}</strong></div>
      <button id="aud-test-btn" class="btn btn-ghost btn-full" style="margin-top:8px; min-height:36px; font-size:12px;">🗣️ Almanca Telaffuzu Test Et</button>
    </div>
  `;

  const musicToggle = modalBody.querySelector('#aud-music-toggle');
  const musicSlider = modalBody.querySelector('#aud-music-slider');
  const musicLabel = modalBody.querySelector('#aud-music-pct');
  const sfxToggle = modalBody.querySelector('#aud-sfx-toggle');
  const sfxSlider = modalBody.querySelector('#aud-sfx-slider');
  const sfxLabel = modalBody.querySelector('#aud-sfx-pct');

  musicToggle.onclick = () => {
    const next = !isMusicEnabled();
    setMusicEnabled(next);
    store.state.music = next;
    if (next && !store.paused) resumeMusic();
    store.notify();
    musicToggle.textContent = next ? 'Açık' : 'Kapalı';
    musicToggle.className = `btn ${next ? 'btn-primary' : 'btn-ghost'}`;
  };

  musicSlider.oninput = () => {
    const pct = Number(musicSlider.value);
    musicLabel.textContent = `%${pct}`;
    const v = pct / 100;
    setMusicVolume(v);
    store.state.musicVolume = v;
    if (pct > 0 && !isMusicEnabled()) {
      setMusicEnabled(true);
      store.state.music = true;
      if (!store.paused) resumeMusic();
      musicToggle.textContent = 'Açık';
      musicToggle.className = 'btn btn-primary';
    }
    store.notify();
  };

  sfxToggle.onclick = () => {
    const next = !isSoundEnabled();
    setSoundEnabled(next);
    store.state.sound = next;
    store.notify();
    sfxToggle.textContent = next ? 'Açık' : 'Kapalı';
    sfxToggle.className = `btn ${next ? 'btn-primary' : 'btn-ghost'}`;
  };

  sfxSlider.oninput = () => {
    const pct = Number(sfxSlider.value);
    sfxLabel.textContent = `%${pct}`;
    const v = pct / 100;
    setSfxVolume(v);
    store.state.sfxVolume = v;
    if (pct > 0 && !isSoundEnabled()) {
      setSoundEnabled(true);
      store.state.sound = true;
      sfxToggle.textContent = 'Açık';
      sfxToggle.className = 'btn btn-primary';
    }
    store.notify();
  };

  const testSamples = [
    { id: 'b1', label: 'das Brot' },
    { id: 'w1', label: 'die Wohnung' },
    { id: 'st1', label: 'der Sportverein' },
    { id: 'ek1', label: 'das Angebot' },
    { id: 'r12', label: 'die Sehenswürdigkeit' }
  ];
  let testIdx = 0;
  modalBody.querySelector('#aud-test-btn').onclick = () => {
    const sample = testSamples[testIdx % testSamples.length];
    testIdx += 1;
    SFX.correct();
    speakGerman(sample.label, sample.id);
    showToast(`🗣️ ${sample.label}`);
  };
}

// 7. Stats & Reset Modal
function openStatsModal() {
  const s = store.state.stats;
  const totalAns = s.totalCorrect + s.totalWrong;
  const acc = totalAns ? Math.round((s.totalCorrect / totalAns) * 100) : 0;
  const artAcc = s.articleTotal ? Math.round((s.articleCorrect / s.articleTotal) * 100) : 0;

  const nextLvl = store.getNextLevelProgress();
  const nextLvlPct = nextLvl
    ? (nextLvl.complete
        ? 100
        : Math.min(99, Math.round(((
            Math.min(1, nextLvl.builtCount / nextLvl.reqBuildings) +
            Math.min(1, nextLvl.themedDone / nextLvl.reqThemed) +
            Math.min(1, nextLvl.mixedDone / nextLvl.reqMixed)
          ) / 3) * 100)))
    : 100;

  openModal('📊 Öğrenme & Şehir İstatistikleri', `Seviye: ${store.getCurrentLevel()} · Toplam Kazanç: ${Math.floor(store.state.totalEarned).toLocaleString('tr-TR')} €`);
  modalBody.innerHTML = `
    <div class="card row" style="font-size:13px;">
      <div>
        <div style="font-size:11px; color:var(--muted);">Oyuncu Takma Adı</div>
        <strong>👤 ${store.state.playerName || 'Belirlenmedi'}</strong>
      </div>
      <button id="btn-change-nick" class="btn btn-ghost" style="min-height:34px; padding:4px 12px; font-size:12px;">✏️ Değiştir</button>
    </div>
    ${nextLvl ? `
      <div class="card" style="font-size:12px;">
        <div class="row" style="margin-bottom:6px;">
          <strong>🎓 Sonraki Seviye: ${nextLvl.nextLevel}</strong>
          <span style="color:var(--primary); font-weight:700;">%${nextLvlPct}</span>
        </div>
        <div style="font-size:11px; color:var(--muted); margin-bottom:6px; line-height:1.45;">
          ${nextLvl.prevLevel} Binaları: <strong style="color:${nextLvl.builtCount >= nextLvl.reqBuildings ? '#86efac' : '#fde047'};">${nextLvl.builtCount}/${nextLvl.reqBuildings}</strong> ·
          Tema Turu: <strong style="color:${nextLvl.themedDone >= nextLvl.reqThemed ? '#86efac' : '#fde047'};">${nextLvl.themedDone}/${nextLvl.reqThemed}</strong> ·
          Karışık Tur: <strong style="color:${nextLvl.mixedDone >= nextLvl.reqMixed ? '#86efac' : '#fde047'};">${Math.min(nextLvl.mixedDone, nextLvl.reqMixed)}/${nextLvl.reqMixed}</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${nextLvlPct}%; background:var(--primary);"></div>
        </div>
      </div>
    ` : '<div class="card" style="font-size:12px; color:var(--gold);">🏆 Maksimum Dil Seviyesine (C1) Ulaştın!</div>'}
    <div class="card" style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
      <div><div style="font-size:11px;color:var(--muted);">Genel Doğruluk</div><strong style="font-size:20px;">%${acc}</strong></div>
      <div><div style="font-size:11px;color:var(--muted);">Artikel Doğruluğu</div><strong style="font-size:20px;color:#38bdf8;">%${artAcc}</strong></div>
      <div><div style="font-size:11px;color:var(--muted);">Öğrenilen Kelime</div><strong style="font-size:20px;color:#86efac;">${store.getMasteredWordCount()}</strong></div>
      <div><div style="font-size:11px;color:var(--muted);">Adam Asmaca Zaferi</div><strong style="font-size:20px;color:var(--gold);">${s.hangmanWins}</strong></div>
    </div>
    <div class="card" style="font-size:12px; color:var(--muted); line-height:1.5;">
      <strong>📱 iPhone'da Uygulama Gibi Oynamak İçin:</strong><br/>
      Safari'de aç → <strong>Paylaş</strong> → <strong>Ana Ekrana Ekle</strong>. Tüm ilerlemen telefonunda çevrimdışı saklanır.
    </div>
    <button id="btn-reset-save" class="btn btn-ghost btn-full" style="color:#fca5a5;">Kayıtlı Oyunu Sıfırla</button>
  `;

  const changeNickBtn = modalBody.querySelector('#btn-change-nick');
  if (changeNickBtn) {
    changeNickBtn.onclick = () => openNicknamePrompt(true);
  }

  let confirmReset = false;
  const resetBtn = modalBody.querySelector('#btn-reset-save');
  resetBtn.onclick = () => {
    if (!confirmReset) {
      confirmReset = true;
      resetBtn.textContent = '⚠️ Emin misin? Sıfırlamak için tekrar tıkla';
      resetBtn.style.background = 'rgba(239,68,68,0.22)';
      resetBtn.style.borderColor = '#ef4444';
      return;
    }
    store.reset();
    try { localStorage.removeItem('deutschstadt_save_v1'); } catch {}
    showToast('Oyun sıfırlandı, yeniden yükleniyor...');
    setTimeout(() => location.reload(), 250);
  };
}

// QA / Test Hook (yalnızca otomatik QA ve öğrenci simülasyonu için read/inspect erişimi)
window.__DEUTSCHSTADT__ = { store, renderer };
