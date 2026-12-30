// DeutschStadt — Firebase Realtime Database Sessiz Oyuncu Senkronizasyonu (Mail/Şifre Yok, Sadece Takma Ad)

import { BUILDINGS, getBuildingDef } from './data.js';

export const FIREBASE_DB_URL = 'https://deutschstadt-c8c68-default-rtdb.europe-west1.firebasedatabase.app';

let lastSyncAt = 0;
let syncInFlight = false;

export function generatePlayerId() {
  const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  return `ds_${rand}`;
}

export function buildPlayerSnapshot(store) {
  const s = store.state;
  const st = s.stats || {};
  const totalAns = (st.totalCorrect || 0) + (st.totalWrong || 0);
  const accuracy = totalAns ? Math.round((st.totalCorrect / totalAns) * 100) : 0;
  const articleAccuracy = st.articleTotal ? Math.round((st.articleCorrect / st.articleTotal) * 100) : 0;

  const placedList = Object.values(s.placed || {});
  const buildingNames = placedList.map((inst) => {
    const def = getBuildingDef(inst.buildingId);
    return def ? `${def.article} ${def.name} (Lv.${inst.tier})` : inst.buildingId;
  });
  const managersCount = placedList.filter((i) => i.hasManager).length;

  const weakWords = store.getWeakWords();
  const topWeakWords = weakWords.slice(0, 6).map((w) => (w.article ? `${w.article} ${w.german}` : w.german));

  return {
    playerId: s.playerId,
    name: (s.playerName || 'Adsız Oyuncu').trim().slice(0, 24),
    level: store.getCurrentLevel(),
    money: Math.floor(s.money || 0),
    totalEarned: Math.floor(s.totalEarned || 0),
    passiveRate: store.getTotalPassiveRate(),
    buildingsCount: placedList.length,
    totalBuildings: BUILDINGS.length,
    buildingNames,
    managersCount,
    masteredWords: store.getMasteredWordCount(),
    totalCorrect: st.totalCorrect || 0,
    totalWrong: st.totalWrong || 0,
    accuracy,
    articleAccuracy,
    hangmanWins: st.hangmanWins || 0,
    reviewsDone: st.reviewsDone || 0,
    weakWordsCount: weakWords.length,
    topWeakWords,
    joinedAt: s.joinedAt || Date.now(),
    lastActiveAt: Date.now(),
    version: 'v26'
  };
}

export async function syncPlayerToCloud(store, { force = false } = {}) {
  if (typeof fetch === 'undefined') return;
  const s = store.state;
  if (!s.playerId || !s.playerName) return;

  const now = Date.now();
  if (!force && (syncInFlight || now - lastSyncAt < 20000)) return;

  syncInFlight = true;
  lastSyncAt = now;
  try {
    const payload = buildPlayerSnapshot(store);
    await fetch(`${FIREBASE_DB_URL}/players/${encodeURIComponent(s.playerId)}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    // Çevrimdışıysa sessizce geç, sonraki turda tekrar dener
  } finally {
    syncInFlight = false;
  }
}

let cmdPollInFlight = false;

export async function pollAdminCommands(store, onCommand) {
  if (typeof fetch === 'undefined' || cmdPollInFlight) return;
  const pid = store.state.playerId;
  if (!pid) return;

  cmdPollInFlight = true;
  try {
    const res = await fetch(`${FIREBASE_DB_URL}/commands/${encodeURIComponent(pid)}.json`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data || typeof data !== 'object') return;

    const entries = Object.entries(data);
    for (const [cmdId, cmd] of entries) {
      if (!cmd) continue;
      // Önce komutu sil (iki kez çalışmasın)
      await fetch(`${FIREBASE_DB_URL}/commands/${encodeURIComponent(pid)}/${encodeURIComponent(cmdId)}.json`, {
        method: 'DELETE'
      }).catch(() => {});

      let moneyNote = '';
      if (cmd.moneyMode === 'add' && typeof cmd.moneyAmount === 'number' && cmd.moneyAmount !== 0) {
        const delta = Math.round(cmd.moneyAmount);
        store.state.money = Math.max(0, Math.floor(store.state.money) + delta);
        if (delta > 0) store.state.totalEarned += delta;
        store.notify();
        moneyNote = delta > 0 ? `+${delta.toLocaleString('tr-TR')} € eklendi!` : `${delta.toLocaleString('tr-TR')} € düşüldü!`;
      } else if (cmd.moneyMode === 'set' && typeof cmd.moneyAmount === 'number' && cmd.moneyAmount >= 0) {
        const target = Math.round(cmd.moneyAmount);
        store.state.money = target;
        if (target > store.state.totalEarned) store.state.totalEarned = target;
        store.notify();
        moneyNote = `Yeni bakiyen: ${target.toLocaleString('tr-TR')} €`;
      }

      if (onCommand) {
        onCommand({
          message: (cmd.message || '').trim(),
          position: cmd.position || 'center',
          moneyNote
        });
      }
      syncPlayerToCloud(store, { force: true });
    }
  } catch {
    // Çevrimdışıysa sessizce geç
  } finally {
    cmdPollInFlight = false;
  }
}
