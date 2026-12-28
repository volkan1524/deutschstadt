// DeutschStadt — Ana Uygulama Kontrolcüsü

import { BUILDINGS, CITY_PLOTS, getBuildingDef } from './data.js';
import { GameStore } from './state.js';
import { CityRenderer } from './cityRenderer.js';
import { renderMiniGameSession } from './minigames.js';
import { renderHangmanGame } from './hangman.js';
import { SFX, isSoundEnabled, setSoundEnabled, speakGerman } from './audio.js';

const store = new GameStore();
setSoundEnabled(store.state.sound);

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

function openModal(title, subtitle = '') {
  modalTitle.textContent = title;
  modalSubtitle.textContent = subtitle;
  modalBody.innerHTML = '';
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalBody.innerHTML = '';
}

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
  btnSound.textContent = isSoundEnabled() ? '🔊' : '🔇';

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
  showToast(`🌙 Sen yokken müdürlerin +${store.offlineEarnings} € kazandı!`);
}

// 1-second Economy & Decay Simulation Loop
setInterval(() => {
  const events = store.tick(1);
  events.forEach((ev) => renderer.spawnFloatingText(ev.plotId, ev.text));
}, 1000);

// Zoom & Top Controls
document.getElementById('btn-zoom-in').onclick = () => renderer.zoomBy(1.2);
document.getElementById('btn-zoom-out').onclick = () => renderer.zoomBy(0.84);
document.getElementById('btn-center').onclick = () => renderer.centerCamera();
btnSound.onclick = () => {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  store.state.sound = next;
  store.notify();
};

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
  openModal('Yeni Bina İnşa Et', `Seçili Parsel: ${plotId.toUpperCase()} · Bakiye: ${Math.floor(store.state.money)} €`);

  const available = BUILDINGS
    .filter((b) => !built.has(b.id))
    .sort((a, b) => a.buildCost - b.buildCost);
  if (!available.length) {
    modalBody.innerHTML = `<div class="card">Tüm binalar inşa edildi! Tebrikler 🎉</div>`;
    return;
  }

  available.forEach((b) => {
    const canAfford = store.state.money >= b.buildCost;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="row">
        <div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="art-badge art-${b.article}">${b.article}</span>
            <strong>${b.name}</strong>
            <span class="lvl-chip">${b.level}</span>
            ${b.isHangman ? '<span class="lvl-chip" style="color:#fde047;border-color:#fde047;">Özel Bina</span>' : ''}
          </div>
          <div style="font-size:12px; color:var(--muted); margin-top:4px;">${b.theme}</div>
          <div style="font-size:11px; color:#86efac; margin-top:3px;">
            ${b.isHangman ? 'Adam Asmaca + 60sn 2x Gelir Boost açar' : `Çalışma: +${b.workReward}€ · Müdür Pasif: +${b.basePassive}€/sn`}
          </div>
        </div>
        <button class="btn ${canAfford ? 'btn-primary' : 'btn-ghost'}" ${canAfford ? '' : 'disabled'}>
          ${b.buildCost} €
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

  openModal(`${def.article} ${def.name} (Lv.${inst.tier})`, `${def.level} · ${def.theme}`);

  modalBody.innerHTML = `
    <div class="card">
      <div class="row" style="margin-bottom:8px;">
        <span style="font-size:13px; color:var(--muted);">Bina Ustalığı</span>
        <strong>${inst.mastery} doğru çözüm</strong>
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
        👔 Müdür Kirala (${def.managerCost} € · Min ${def.managerMinMastery} ustalık)
      </button>
    ` : ''}

    ${inst.tier < 3 ? `
      <button id="act-upgrade" class="btn btn-ghost btn-full" ${store.state.money < upgCost ? 'disabled' : ''}>
        ⬆️ Binayı Yükselt Lv.${inst.tier + 1} (${upgCost} € · Yeni Mimari & +65% Gelir)
      </button>
    ` : `<div class="card" style="text-align:center; font-size:12px; color:var(--gold);">⭐ Maksimum Mimari Seviye (Lv.3)</div>`}
  `;

  modalBody.querySelector('#act-work').onclick = () => {
    openModal(`${def.article} ${def.name} — ${needsReview ? 'Verim Tekrarı' : 'Kelime Çalışması'}`, def.theme);
    renderMiniGameSession({
      container: modalBody,
      store,
      plotId,
      mode: needsReview ? 'review' : 'work',
      onFloating: (pid, txt) => renderer.spawnFloatingText(pid, txt),
      onComplete: () => openBuildingInspector(plotId)
    });
  };

  modalBody.querySelector('#act-mixed').onclick = () => {
    openModal(`🔀 Karışık ${def.level} Çalışması`, `Tüm ${def.level} binalarından karma kelimeler (binadan bağımsız)`);
    renderMiniGameSession({
      container: modalBody,
      store,
      plotId,
      mode: 'mixed',
      onFloating: (pid, txt) => renderer.spawnFloatingText(pid, txt),
      onComplete: () => openBuildingInspector(plotId)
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
  openModal('🏛️ das Rätselhaus — Adam Asmaca', 'Kazanınca büyük ödül + 60sn tüm şehirde 2x Gelir Boost!');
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
        <span>İlerleme: ${q.current}/${q.target}</span>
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

// 6. Stats & Reset Modal
function openStatsModal() {
  const s = store.state.stats;
  const totalAns = s.totalCorrect + s.totalWrong;
  const acc = totalAns ? Math.round((s.totalCorrect / totalAns) * 100) : 0;
  const artAcc = s.articleTotal ? Math.round((s.articleCorrect / s.articleTotal) * 100) : 0;

  openModal('📊 Öğrenme & Şehir İstatistikleri', `Seviye: ${store.getCurrentLevel()} · Toplam Kazanç: ${Math.floor(store.state.totalEarned)} €`);
  modalBody.innerHTML = `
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

  modalBody.querySelector('#btn-reset-save').onclick = () => {
    store.reset();
    showToast('Oyun sıfırlandı.');
    closeModal();
  };
}

// QA / Test Hook (yalnızca otomatik QA ve öğrenci simülasyonu için read/inspect erişimi)
window.__DEUTSCHSTADT__ = { store, renderer };
