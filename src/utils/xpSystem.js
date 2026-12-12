import { getIstDateKey, getIstSnapshot } from './istTime';

export const XP_STORAGE_KEY = 'worthit_xp_profile_v1';
export const QUESTS_STORAGE_KEY = 'worthit_daily_quests_v1';
export const RIVALRY_STORAGE_KEY = 'worthit_rivalry_v1';
export const PENDING_REF_KEY = 'worthit_pending_ref_v1';
export const MAX_LEVEL = 100;

/**
 * Exact XP required to advance FROM `level` TO `level + 1`:
 * - Level 1 -> 2: 1,000 XP
 * - Level 2 -> 3: 2,500 XP
 * - Level 3 -> 4: 3,500 XP
 * - Level L -> L+1: 2,500 + (L - 2) * 1,000 XP
 */
export function getXpRequiredForLevel(level) {
  if (level <= 1) return 1000;
  if (level >= MAX_LEVEL) return 0;
  return 2500 + (level - 2) * 1000;
}

export function computeLevelFromTotalXp(totalXp) {
  let remaining = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  while (level < MAX_LEVEL) {
    const needed = getXpRequiredForLevel(level);
    if (remaining < needed) {
      return {
        level,
        xpIntoLevel: remaining,
        xpForNext: needed,
        progressPct: Math.min(100, Math.round((remaining / needed) * 100)),
        isMaxLevel: false,
      };
    }
    remaining -= needed;
    level += 1;
  }
  return {
    level: MAX_LEVEL,
    xpIntoLevel: remaining,
    xpForNext: 0,
    progressPct: 100,
    isMaxLevel: true,
  };
}

export const MILESTONE_REWARDS = [
  {
    level: 1,
    id: 'rookie',
    title: 'Impulse Rookie',
    badge: '🌱',
    perk: 'Starting rank — every rupee resisted counts!',
  },
  {
    level: 5,
    id: 'chai_monk',
    title: 'Chai Monk',
    badge: '🍵',
    perk: 'Unlocks Chai Monk flair & +5% XP aura',
  },
  {
    level: 10,
    id: 'emi_slayer',
    title: 'EMI Slayer',
    badge: '⚔️',
    perk: 'Unlocks Gold Profile Border & +10% XP aura',
  },
  {
    level: 25,
    id: 'budget_ninja',
    title: 'Budget Ninja',
    badge: '🥷',
    perk: 'Unlocks Ninja Title & +15% XP aura',
  },
  {
    level: 50,
    id: 'sovereign',
    title: 'Lv.50 Saver Sovereign',
    badge: '👑',
    perk: 'Unlocks Sovereign Crown & +25% XP aura',
  },
  {
    level: 100,
    id: 'mythic',
    title: 'Lv.100 Mythic Accountant',
    badge: '💎',
    perk: 'Ultimate Level 100 Legend Status',
  },
];

export function getUnlockedMilestones(level) {
  return MILESTONE_REWARDS.filter((m) => level >= m.level);
}

export function getHighestMilestone(level) {
  const unlocked = getUnlockedMilestones(level);
  return unlocked[unlocked.length - 1] || MILESTONE_REWARDS[0];
}

export const REFERRAL_TIERS = [
  { count: 1, label: '1 Friend Invited', reward: '🤝 Campus Connector Badge + 500 XP' },
  { count: 3, label: '3 Friends Invited', reward: '⚡ +10% Permanent XP Aura' },
  { count: 5, label: '5 Friends Invited', reward: '👑 Campus Ambassador Flair' },
  { count: 10, label: '10 Friends Invited', reward: '💎 Squad Legend + 2,500 XP' },
];

/** 2x XP Happy Hour runs 8:00 PM - 10:00 PM IST daily */
export function isXpHappyHourIst(date = new Date()) {
  const snap = getIstSnapshot(date);
  return snap.hour24 >= 20 && snap.hour24 < 22;
}

export function getWeeklyRaidKey(date = new Date()) {
  const snap = getIstSnapshot(date);
  const d = new Date(`${snap.dateKey}T12:00:00Z`);
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diffToMon);
  return `raid-${d.toISOString().slice(0, 10)}`;
}

export function loadXpProfile() {
  try {
    const raw = localStorage.getItem(XP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        totalXp: Math.max(0, Math.floor(Number(parsed?.totalXp) || 0)),
        equippedTitleId: typeof parsed?.equippedTitleId === 'string' ? parsed.equippedTitleId : 'rookie',
        duelWins: Math.max(0, Math.floor(Number(parsed?.duelWins) || 0)),
        duelLosses: Math.max(0, Math.floor(Number(parsed?.duelLosses) || 0)),
        referralCount: Math.max(0, Math.floor(Number(parsed?.referralCount) || 0)),
        pendingLevelSpins: Math.max(0, Math.floor(Number(parsed?.pendingLevelSpins) || 0)),
      };
    }
  } catch {
    // Ignore
  }
  return {
    totalXp: 0,
    equippedTitleId: 'rookie',
    duelWins: 0,
    duelLosses: 0,
    referralCount: 0,
    pendingLevelSpins: 0,
  };
}

export function saveXpProfile(profile) {
  try {
    localStorage.setItem(XP_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore
  }
  return profile;
}

export function awardXp(baseXp, { referralCount = 0 } = {}) {
  const profile = loadXpProfile();
  const prevInfo = computeLevelFromTotalXp(profile.totalXp);

  let multiplier = 1;
  if (isXpHappyHourIst()) multiplier *= 2;
  if (prevInfo.level >= 50) multiplier += 0.25;
  else if (prevInfo.level >= 25) multiplier += 0.15;
  else if (prevInfo.level >= 10) multiplier += 0.1;
  else if (prevInfo.level >= 5) multiplier += 0.05;
  if (Math.max(referralCount, profile.referralCount) >= 3) multiplier += 0.1;

  const finalXp = Math.max(1, Math.round(baseXp * multiplier));
  const nextTotal = profile.totalXp + finalXp;
  const nextInfo = computeLevelFromTotalXp(nextTotal);
  const levelsGained = Math.max(0, nextInfo.level - prevInfo.level);

  const updated = saveXpProfile({
    ...profile,
    totalXp: nextTotal,
    pendingLevelSpins: profile.pendingLevelSpins + levelsGained,
  });

  return {
    profile: updated,
    earnedXp: finalXp,
    leveledUp: levelsGained > 0,
    newLevel: nextInfo.level,
    multiplier,
  };
}

export const DAILY_QUEST_DEFS = [
  { id: 'resist_one', title: 'Resist an Impulse or Win Battle', xp: 250, emoji: '🫡' },
  { id: 'play_arcade', title: 'Complete 1 Play & Save Arcade Round', xp: 250, emoji: '🎮' },
  { id: 'duel_or_feed', title: 'Start a 1v1 Duel or Post to Live Feed', xp: 250, emoji: '⚔️' },
];

export function loadDailyQuests() {
  const today = getIstDateKey();
  try {
    const raw = localStorage.getItem(QUESTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === today && Array.isArray(parsed.completed)) {
        return { date: today, completed: parsed.completed, sweepClaimed: Boolean(parsed.sweepClaimed) };
      }
    }
  } catch {
    // Ignore
  }
  return { date: today, completed: [], sweepClaimed: false };
}

export function completeDailyQuest(questId) {
  const state = loadDailyQuests();
  if (state.completed.includes(questId)) return { state, newlyCompleted: false, sweepBonus: false };
  const nextCompleted = [...state.completed, questId];
  const sweepBonus = nextCompleted.length === DAILY_QUEST_DEFS.length && !state.sweepClaimed;
  const nextState = {
    date: state.date,
    completed: nextCompleted,
    sweepClaimed: state.sweepClaimed || sweepBonus,
  };
  try {
    localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore
  }
  return { state: nextState, newlyCompleted: true, sweepBonus };
}

export function loadRivalryRecords() {
  try {
    const raw = localStorage.getItem(RIVALRY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore
  }
  return {};
}

export function recordRivalryMatch(opponentName, didWin) {
  const clean = String(opponentName || '').trim().slice(0, 24);
  if (!clean) return loadRivalryRecords();
  const map = loadRivalryRecords();
  const prev = map[clean] || { wins: 0, losses: 0, lastPlayedAt: null };
  map[clean] = {
    wins: prev.wins + (didWin ? 1 : 0),
    losses: prev.losses + (didWin ? 0 : 1),
    lastPlayedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(RIVALRY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
  return map;
}
