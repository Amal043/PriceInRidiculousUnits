import { getIstDateKey, getIstYesterdayDateKey } from './istTime';

const STREAK_KEY = 'worthit_streak_v1';
export const MAX_STREAK_DAYS = 730; // 365 * 2 (2 Years)

export const ACHIEVEMENT_BADGES = [
  { id: 'tapri_monk', emoji: '🧘‍♂️', title: 'Tapri Monk', desc: 'Resisted your first impulse buy' },
  { id: 'dodger', emoji: '🛡️', title: 'Impulse Dodger', desc: 'Resisted 3+ impulse purchases' },
  { id: 'streak_5', emoji: '🔥', title: '5-Day Spark', desc: '5 consecutive IST login days' },
  { id: 'saver_10k', emoji: '👑', title: '₹10K Certified Saver', desc: 'Saved ₹10,000+ total across modes' },
  { id: 'boss_slayer', emoji: '⚡', title: 'Boss Slayer', desc: 'Caught the 10-Stage Surprise Me Boss' },
];

export const STREAK_ROADMAP = [
  {
    days: 1,
    emoji: '🌱',
    title: 'Day 1 Check-In (2 Fun Tools)',
    reward: '+100 XP • 2 Tools',
    xp: 100,
    desc: 'Unlocks Hostel Squad & Friend Roulette!',
  },
  {
    days: 3,
    emoji: '🧰',
    title: '3-Day Streak (5 Fun Tools)',
    reward: '+250 XP • 5 Tools',
    xp: 250,
    desc: 'Unlocks Crime Mugshot, Broke Date & Free Delivery Trap!',
  },
  {
    days: 5,
    emoji: '⚡',
    title: '5-Day Spark',
    reward: '+500 Bonus XP',
    xp: 500,
    desc: '5 straight days without ghosting your wallet.',
  },
  {
    days: 7,
    emoji: '🔓',
    title: '7-Day Master (ALL 16 Tools!)',
    reward: '+800 XP • All 16 Tools',
    xp: 800,
    desc: 'Unlocks EVERY Fun Tool & Chaos Trap on WorthIt?!',
  },
  {
    days: 15,
    emoji: '🛡️',
    title: 'Fortnight Fighter',
    reward: '+1,200 XP + Shield',
    xp: 1200,
    desc: 'Half a month of pure financial discipline!',
  },
  {
    days: 30,
    emoji: '🧢',
    title: '30-Day Habit Master',
    reward: '+2,500 XP + WorthIt? Cap',
    xp: 2500,
    merchType: 'cap',
    desc: 'Unlocks the embroidered WorthIt? Dad Cap badge!',
  },
  {
    days: 50,
    emoji: '👕',
    title: 'Official WorthIt? T-Shirt',
    reward: '+4,000 XP + Collector Tee',
    xp: 4000,
    merchType: 'tshirt',
    desc: 'Heavyweight Neo-Brutalist graphic tee: "I RESISTED ON WORTHIT?"',
  },
  {
    days: 100,
    emoji: '🩳',
    title: 'WorthIt? Cozy Pajama Set',
    reward: '+7,500 XP + Lounge Pajama',
    xp: 7500,
    merchType: 'pajama',
    desc: '100-Day Zero-Regret Lounge Pajama Set — sleep like a millionaire!',
  },
  {
    days: 180,
    emoji: '🧥',
    title: '6-Month Oversized Hoodie',
    reward: '+12,000 XP + Hoodie',
    xp: 12000,
    merchType: 'hoodie',
    desc: '180 days strong! Cozy anti-EMI heavyweight hoodie.',
  },
  {
    days: 365,
    emoji: '🏆',
    title: '1-Year Legend Kit',
    reward: '+25,000 XP + Gold Trophy',
    xp: 25000,
    desc: '365 days! Full Year of Financial Enlightenment.',
  },
  {
    days: 500,
    emoji: '🎒',
    title: '500-Day Backpack',
    reward: '+35,000 XP + Backpack',
    xp: 35000,
    desc: 'Carries all the money you did not waste.',
  },
  {
    days: 730,
    emoji: '👑',
    title: '2-Year Mythic Vault',
    reward: '+75,000 XP + Full Merch Vault',
    xp: 75000,
    desc: '365 × 2 = 730 Days! Ultimate WorthIt? Grandmaster.',
  },
];

export function getStreakState() {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          streakDays: Math.min(MAX_STREAK_DAYS, Math.max(0, Number(parsed.streakDays) || 0)),
          lastLoginDate: parsed.lastLoginDate || parsed.lastResistDate || null,
          lastResistDate: parsed.lastResistDate || null,
          totalResists: Math.max(0, Number(parsed.totalResists) || 0),
          badges: Array.isArray(parsed.badges) ? parsed.badges : [],
          claimedMilestones: Array.isArray(parsed.claimedMilestones)
            ? parsed.claimedMilestones
            : [],
        };
      }
    }
  } catch {
    // Ignore
  }
  return {
    streakDays: 0,
    lastLoginDate: null,
    lastResistDate: null,
    totalResists: 0,
    badges: [],
    claimedMilestones: [],
  };
}

function saveStreakState(state) {
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function canClaimDailyStreak(state) {
  return state?.lastLoginDate !== getIstDateKey();
}

export function claimDailyLoginStreak() {
  const prev = getStreakState();
  const today = getIstDateKey();
  const yesterday = getIstYesterdayDateKey();

  if (prev.lastLoginDate === today) {
    return {
      state: prev,
      claimedToday: false,
      newlyUnlockedMilestones: [],
      totalXpAwarded: 0,
    };
  }

  let nextStreak = 1;
  if (prev.lastLoginDate === yesterday) {
    nextStreak = Math.min(MAX_STREAK_DAYS, prev.streakDays + 1);
  }

  const claimedSet = new Set(prev.claimedMilestones);
  const newlyUnlockedMilestones = [];
  let totalXpAwarded = 50; // Base daily check-in XP

  for (const m of STREAK_ROADMAP) {
    if (nextStreak >= m.days && !claimedSet.has(m.days)) {
      claimedSet.add(m.days);
      newlyUnlockedMilestones.push(m);
      totalXpAwarded += m.xp;
    }
  }

  const badgeSet = new Set(prev.badges);
  if (nextStreak >= 5) badgeSet.add('streak_5');

  const next = {
    ...prev,
    streakDays: nextStreak,
    lastLoginDate: today,
    badges: [...badgeSet],
    claimedMilestones: [...claimedSet],
  };
  saveStreakState(next);

  return {
    state: next,
    claimedToday: true,
    newlyUnlockedMilestones,
    totalXpAwarded,
  };
}

export function recordResistAction({ totalSavedInr, bossDefeated = false } = {}) {
  const prev = getStreakState();
  const today = getIstDateKey();

  const nextResists = prev.totalResists + (bossDefeated ? 0 : 1);
  const badgeSet = new Set(prev.badges);

  if (nextResists >= 1) badgeSet.add('tapri_monk');
  if (nextResists >= 3) badgeSet.add('dodger');
  if (prev.streakDays >= 5) badgeSet.add('streak_5');
  if (typeof totalSavedInr === 'number' && totalSavedInr >= 10000) badgeSet.add('saver_10k');
  if (bossDefeated) badgeSet.add('boss_slayer');

  const next = {
    ...prev,
    lastResistDate: today,
    totalResists: nextResists,
    badges: [...badgeSet],
  };
  saveStreakState(next);
  return next;
}
