// DeutschStadt — Oyun Durumu, Ekonomi, Müdür Verim Düşmesi, Hata Havuzu & Kayıt Sistemi

import { BUILDINGS, CITY_PLOTS, LEVEL_ORDER, QUEST_TEMPLATES, getBuildingDef } from './data.js';

const STORAGE_KEY = 'deutschstadt_save_v1';

export function createInitialState() {
  const placed = {};
  CITY_PLOTS.forEach((p) => {
    if (p.defaultBuilding) {
      placed[p.id] = {
        plotId: p.id,
        buildingId: p.defaultBuilding,
        tier: 1, // 1..3 (görsel evrim)
        mastery: 0,
        hasManager: false,
        efficiency: 100, // 20..100
        lastTickAt: Date.now()
      };
    }
  });

  return {
    money: 50,
    totalEarned: 50,
    placed, // plotId -> building instance
    combo: 0,
    boostUntil: 0, // timestamp for 2x city boost from Hangman
    sound: true,
    wordStats: {}, // wordId -> { correct: 0, wrong: 0, lastSeen: ts, weakScore: 0 }
    stats: {
      totalCorrect: 0,
      totalWrong: 0,
      articleCorrect: 0,
      articleTotal: 0,
      managersHired: 0,
      hangmanWins: 0,
      reviewsDone: 0
    },
    claimedQuests: [],
    lastSavedAt: Date.now()
  };
}

export class GameStore {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.offlineEarnings = this.applyOfflineProgress();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.save();
    this.listeners.forEach((fn) => fn(this.state));
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return { ...createInitialState(), ...parsed };
    } catch {
      return createInitialState();
    }
  }

  save() {
    try {
      this.state.lastSavedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // storage quota ignore
    }
  }

  reset() {
    this.state = createInitialState();
    this.notify();
  }

  applyOfflineProgress() {
    const now = Date.now();
    const elapsedSec = Math.min(3600 * 4, Math.max(0, Math.floor((now - (this.state.lastSavedAt || now)) / 1000)));
    if (elapsedSec < 5) return 0;

    let earned = 0;
    Object.values(this.state.placed).forEach((inst) => {
      if (!inst.hasManager) return;
      const def = getBuildingDef(inst.buildingId);
      if (!def || def.basePassive <= 0) return;
      const avgEff = Math.max(20, inst.efficiency - (def.decayPerMin * (elapsedSec / 60)) * 0.5) / 100;
      const tierMult = 1 + (inst.tier - 1) * 0.65;
      earned += Math.floor(def.basePassive * tierMult * avgEff * elapsedSec);
      inst.efficiency = Math.max(20, inst.efficiency - def.decayPerMin * (elapsedSec / 60));
    });

    if (earned > 0) {
      this.state.money += earned;
      this.state.totalEarned += earned;
      this.save();
    }
    return earned;
  }

  isBoostActive() {
    return Date.now() < (this.state.boostUntil || 0);
  }

  getBoostRemainingSec() {
    return Math.max(0, Math.ceil(((this.state.boostUntil || 0) - Date.now()) / 1000));
  }

  getComboMultiplier() {
    if (this.state.combo >= 10) return 2;
    if (this.state.combo >= 6) return 1.5;
    if (this.state.combo >= 3) return 1.25;
    return 1;
  }

  getCurrentLevel() {
    let maxIdx = 0;
    Object.values(this.state.placed).forEach((inst) => {
      const def = getBuildingDef(inst.buildingId);
      if (!def) return;
      const idx = LEVEL_ORDER.indexOf(def.level);
      if (idx > maxIdx) maxIdx = idx;
    });
    return LEVEL_ORDER[maxIdx];
  }

  getCurrentLevelIndex() {
    return LEVEL_ORDER.indexOf(this.getCurrentLevel());
  }

  getBuildingPassiveRate(inst) {
    if (!inst || !inst.hasManager) return 0;
    const def = getBuildingDef(inst.buildingId);
    if (!def || def.basePassive <= 0) return 0;
    const tierMult = 1 + (inst.tier - 1) * 0.65;
    const effMult = Math.max(20, inst.efficiency) / 100;
    const boostMult = this.isBoostActive() ? 2 : 1;
    return +(def.basePassive * tierMult * effMult * boostMult).toFixed(1);
  }

  getTotalPassiveRate() {
    let sum = 0;
    Object.values(this.state.placed).forEach((inst) => {
      sum += this.getBuildingPassiveRate(inst);
    });
    return +sum.toFixed(1);
  }

  getBuiltBuildingIds() {
    return new Set(Object.values(this.state.placed).map((p) => p.buildingId));
  }

  hasHangmanBuilding() {
    return this.getBuiltBuildingIds().has('raetselhaus');
  }

  getMasteredWordCount() {
    return Object.values(this.state.wordStats).filter((s) => s.correct >= 1 && s.weakScore <= 0).length;
  }

  getWeakWords() {
    const all = BUILDINGS.flatMap((b) => b.words.map((w) => ({ ...w, buildingId: b.id, buildingName: b.name, level: b.level })));
    return all
      .filter((w) => (this.state.wordStats[w.id]?.weakScore || 0) > 0)
      .sort((a, b) => (this.state.wordStats[b.id]?.weakScore || 0) - (this.state.wordStats[a.id]?.weakScore || 0));
  }

  // Akıllı Hata Havuzu: Zayıf kelimelere 3x ağırlık vererek kelime seçer
  pickWeightedWord(buildingId, excludeId = null) {
    const def = getBuildingDef(buildingId);
    if (!def || !def.words.length) return null;
    const pool = def.words.filter((w) => w.id !== excludeId);
    const list = pool.length ? pool : def.words;
    const weighted = [];
    list.forEach((w) => {
      const ws = this.state.wordStats[w.id];
      const weight = ws && ws.weakScore > 0 ? 4 : (!ws ? 2 : 1);
      for (let i = 0; i < weight; i++) weighted.push(w);
    });
    return weighted[Math.floor(Math.random() * weighted.length)];
  }

  // 1 saniyelik simülasyon adımı (pasif gelir + müdür verim düşmesi)
  tick(dtSec = 1) {
    let gained = 0;
    const floatingEvents = [];
    Object.values(this.state.placed).forEach((inst) => {
      if (!inst.hasManager) return;
      const def = getBuildingDef(inst.buildingId);
      if (!def || def.basePassive <= 0) return;
      const rate = this.getBuildingPassiveRate(inst);
      const amt = rate * dtSec;
      gained += amt;
      if (amt >= 1 && Math.random() < 0.35) {
        floatingEvents.push({ plotId: inst.plotId, text: `+${Math.round(amt)}€` });
      }
      // Zamanla verim düşmesi (%100 -> %20)
      const decayStep = (def.decayPerMin / 60) * dtSec;
      inst.efficiency = Math.max(20, inst.efficiency - decayStep);
    });

    if (gained > 0) {
      this.state.money += gained;
      this.state.totalEarned += gained;
    }
    this.notify();
    return floatingEvents;
  }

  buildOnPlot(plotId, buildingId) {
    if (this.state.placed[plotId]) return { ok: false, msg: 'Bu arsa zaten dolu.' };
    const def = getBuildingDef(buildingId);
    if (!def) return { ok: false, msg: 'Bina bulunamadı.' };
    if (this.getBuiltBuildingIds().has(buildingId)) {
      return { ok: false, msg: 'Bu bina şehrinde zaten mevcut.' };
    }
    if (this.state.money < def.buildCost) {
      return { ok: false, msg: `Yetersiz bakiye! ${def.buildCost}€ gerekiyor.` };
    }
    this.state.money -= def.buildCost;
    this.state.placed[plotId] = {
      plotId,
      buildingId,
      tier: 1,
      mastery: 0,
      hasManager: false,
      efficiency: 100,
      lastTickAt: Date.now()
    };
    this.notify();
    return { ok: true, def };
  }

  getUpgradeCost(inst) {
    const def = getBuildingDef(inst.buildingId);
    if (!def) return 99999;
    return Math.round(def.buildCost * (inst.tier === 1 ? 2.2 : 4.5));
  }

  upgradeBuilding(plotId) {
    const inst = this.state.placed[plotId];
    if (!inst) return { ok: false, msg: 'Bina bulunamadı.' };
    if (inst.tier >= 3) return { ok: false, msg: 'Bina zaten maksimum seviyede (Lv.3)!' };
    const cost = this.getUpgradeCost(inst);
    if (this.state.money < cost) return { ok: false, msg: `${cost}€ gerekiyor.` };
    this.state.money -= cost;
    inst.tier += 1;
    this.notify();
    return { ok: true, tier: inst.tier };
  }

  hireManager(plotId) {
    const inst = this.state.placed[plotId];
    if (!inst) return { ok: false, msg: 'Bina bulunamadı.' };
    const def = getBuildingDef(inst.buildingId);
    if (inst.hasManager) return { ok: false, msg: 'Müdür zaten atanmış.' };
    if (inst.mastery < def.managerMinMastery) {
      return { ok: false, msg: `Önce bu binada en az ${def.managerMinMastery} kelime çözmelisin.` };
    }
    if (this.state.money < def.managerCost) {
      return { ok: false, msg: `Müdür için ${def.managerCost}€ gerekiyor.` };
    }
    this.state.money -= def.managerCost;
    inst.hasManager = true;
    inst.efficiency = 100;
    this.state.stats.managersHired += 1;
    this.notify();
    return { ok: true };
  }

  recordAnswer({ plotId, wordId, isCorrect, articleTested = false, articleCorrect = false, isReview = false }) {
    const inst = this.state.placed[plotId];
    const def = inst ? getBuildingDef(inst.buildingId) : null;

    if (wordId) {
      if (!this.state.wordStats[wordId]) {
        this.state.wordStats[wordId] = { correct: 0, wrong: 0, lastSeen: Date.now(), weakScore: 0 };
      }
      const ws = this.state.wordStats[wordId];
      ws.lastSeen = Date.now();
      if (isCorrect) {
        ws.correct += 1;
        ws.weakScore = Math.max(0, ws.weakScore - 1);
      } else {
        ws.wrong += 1;
        ws.weakScore = Math.min(5, ws.weakScore + 2);
      }
    }

    if (articleTested) {
      this.state.stats.articleTotal += 1;
      if (articleCorrect) this.state.stats.articleCorrect += 1;
    }

    let earned = 0;
    if (isCorrect) {
      this.state.stats.totalCorrect += 1;
      this.state.combo += 1;
      const base = def ? def.workReward : 15;
      const tierMult = inst ? 1 + (inst.tier - 1) * 0.45 : 1;
      const artBonus = articleTested && articleCorrect ? 1.25 : 1;
      const boostMult = this.isBoostActive() ? 2 : 1;
      earned = Math.round(base * tierMult * this.getComboMultiplier() * artBonus * boostMult);
      this.state.money += earned;
      this.state.totalEarned += earned;
      if (inst) {
        inst.mastery += 1;
        if (inst.hasManager) {
          inst.efficiency = Math.min(100, inst.efficiency + (isReview ? 45 : 25));
        }
      }
    } else {
      this.state.stats.totalWrong += 1;
      this.state.combo = 0;
    }

    this.notify();
    return { earned, combo: this.state.combo, multiplier: this.getComboMultiplier() };
  }

  completeReviewRound(plotId) {
    const inst = this.state.placed[plotId];
    if (inst && inst.hasManager) {
      inst.efficiency = 100;
      this.state.stats.reviewsDone += 1;
      this.notify();
    }
  }

  rewardHangmanWin(wordId) {
    const levelBonus = (this.getCurrentLevelIndex() + 1) * 120;
    this.state.money += levelBonus;
    this.state.totalEarned += levelBonus;
    this.state.stats.hangmanWins += 1;
    this.state.boostUntil = Date.now() + 45 * 1000; // 45 saniye şehir geneli 2x Boost
    if (wordId) {
      if (!this.state.wordStats[wordId]) {
        this.state.wordStats[wordId] = { correct: 0, wrong: 0, lastSeen: Date.now(), weakScore: 0 };
      }
      this.state.wordStats[wordId].correct += 1;
      this.state.wordStats[wordId].weakScore = Math.max(0, this.state.wordStats[wordId].weakScore - 2);
    }
    this.notify();
    return { reward: levelBonus };
  }

  getQuestStatus() {
    const values = {
      totalCorrect: this.state.stats.totalCorrect,
      articleCorrect: this.state.stats.articleCorrect,
      managersHired: this.state.stats.managersHired,
      buildingsCount: Object.keys(this.state.placed).length,
      hangmanWins: this.state.stats.hangmanWins,
      reviewsDone: this.state.stats.reviewsDone,
      levelIndex: this.getCurrentLevelIndex()
    };

    return QUEST_TEMPLATES.map((q) => {
      const current = values[q.metric] || 0;
      const claimed = this.state.claimedQuests.includes(q.id);
      const ready = current >= q.target && !claimed;
      return { ...q, current: Math.min(current, q.target), ready, claimed };
    });
  }

  claimQuest(questId) {
    const q = this.getQuestStatus().find((x) => x.id === questId);
    if (!q || !q.ready) return { ok: false };
    this.state.claimedQuests.push(questId);
    this.state.money += q.reward;
    this.state.totalEarned += q.reward;
    this.notify();
    return { ok: true, reward: q.reward };
  }
}
