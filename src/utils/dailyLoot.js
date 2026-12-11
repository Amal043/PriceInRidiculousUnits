export const LOOT_STORAGE_KEY = 'worthit_daily_loot_v1';

export const WALLET_HATS = [
  { id: 'shades', emoji: '🕶️', name: 'Cool Shades', desc: 'Too cool for flash sales' },
  { id: 'crown', emoji: '👑', name: 'Saver Crown', desc: 'Royalty of resisting' },
  { id: 'halo', emoji: '😇', name: 'Angel Halo', desc: 'Zero 2 AM regrets' },
  { id: 'grad', emoji: '🎓', name: 'Hostel Legend', desc: 'Maggi & savings PhD' },
];

const VALID_HAT_IDS = new Set(WALLET_HATS.map((h) => h.id));

export function getTodayDateKey() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayDateKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATE = {
  lastClaimDate: null,
  ladderDay: 0, // 0..7 claimed in current 7-day cycle
  streakShields: 0,
  arcadeBoostActive: false,
  unlockedHats: [],
  equippedHat: null,
};

function sanitizeLootState(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_STATE };
  const lastClaimDate =
    typeof raw.lastClaimDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastClaimDate)
      ? raw.lastClaimDate
      : null;
  const ladderDay = Math.max(0, Math.min(7, Math.floor(Number(raw.ladderDay) || 0)));
  const streakShields = Math.max(0, Math.min(10, Math.floor(Number(raw.streakShields) || 0)));
  const arcadeBoostActive = Boolean(raw.arcadeBoostActive);
  const unlockedHats = Array.isArray(raw.unlockedHats)
    ? [...new Set(raw.unlockedHats.filter((id) => VALID_HAT_IDS.has(id)))]
    : [];
  const equippedHat =
    typeof raw.equippedHat === 'string' && unlockedHats.includes(raw.equippedHat)
      ? raw.equippedHat
      : null;

  return {
    lastClaimDate,
    ladderDay,
    streakShields,
    arcadeBoostActive,
    unlockedHats,
    equippedHat,
  };
}

export function loadDailyLootState() {
  try {
    const raw = localStorage.getItem(LOOT_STORAGE_KEY);
    if (raw) return sanitizeLootState(JSON.parse(raw));
  } catch {
    // Ignore
  }
  return { ...DEFAULT_STATE };
}

function saveDailyLootState(state) {
  const clean = sanitizeLootState(state);
  try {
    localStorage.setItem(LOOT_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore
  }
  return clean;
}

export function canClaimTodayLoot(state) {
  return state?.lastClaimDate !== getTodayDateKey();
}

export function claimDailyLootBox() {
  const current = loadDailyLootState();
  const today = getTodayDateKey();
  if (current.lastClaimDate === today) {
    return { state: current, reward: null, alreadyClaimed: true };
  }

  const yesterday = getYesterdayDateKey();
  let nextLadderDay = 1;
  let nextShields = current.streakShields;

  if (current.lastClaimDate === yesterday) {
    nextLadderDay = current.ladderDay >= 7 ? 1 : current.ladderDay + 1;
  } else if (current.lastClaimDate && current.streakShields > 0 && current.ladderDay > 0) {
    // Automatically consume 1 Streak Shield to preserve ladder progress!
    nextShields = Math.max(0, current.streakShields - 1);
    nextLadderDay = current.ladderDay >= 7 ? 1 : current.ladderDay + 1;
  }

  const lockedHats = WALLET_HATS.filter((h) => !current.unlockedHats.includes(h.id));
  const roll = Math.random();

  let reward;
  const nextUnlockedHats = [...current.unlockedHats];
  let nextEquippedHat = current.equippedHat;
  let nextArcadeBoost = current.arcadeBoostActive;

  if (lockedHats.length > 0 && (nextLadderDay === 7 || roll < 0.42)) {
    const hat = lockedHats[Math.floor(Math.random() * lockedHats.length)];
    nextUnlockedHats.push(hat.id);
    nextEquippedHat = hat.id;
    reward = {
      type: 'wallet_hat',
      hatId: hat.id,
      emoji: hat.emoji,
      title: `Wallet Pet Hat: ${hat.name}`,
      desc: `${hat.desc} — Equipped automatically on your Wallet Pet!`,
    };
  } else if (!current.arcadeBoostActive && roll < 0.72) {
    nextArcadeBoost = true;
    reward = {
      type: 'arcade_boost',
      emoji: '⚡',
      title: '2× Arcade Score Boost',
      desc: 'Your next Play & Save 🎮 Arcade round will pay 2× savings!',
    };
  } else {
    nextShields = Math.min(10, nextShields + 1);
    reward = {
      type: 'streak_shield',
      emoji: '🛡️',
      title: 'Streak Freeze Shield (+1)',
      desc: 'Automatically protects your 7-day ladder if you miss a day!',
    };
  }

  const saved = saveDailyLootState({
    lastClaimDate: today,
    ladderDay: nextLadderDay,
    streakShields: nextShields,
    arcadeBoostActive: nextArcadeBoost,
    unlockedHats: nextUnlockedHats,
    equippedHat: nextEquippedHat,
  });

  return { state: saved, reward, alreadyClaimed: false };
}

export function consumeArcadeBoost() {
  const current = loadDailyLootState();
  if (!current.arcadeBoostActive) return current;
  return saveDailyLootState({ ...current, arcadeBoostActive: false });
}

export function equipWalletHat(hatId) {
  const current = loadDailyLootState();
  const nextHat = hatId && current.unlockedHats.includes(hatId) ? hatId : null;
  return saveDailyLootState({ ...current, equippedHat: nextHat });
}
