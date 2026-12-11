const STREAK_KEY = 'worthit_streak_v1';

export const ACHIEVEMENT_BADGES = [
  { id: 'tapri_monk', emoji: '🧘‍♂️', title: 'Tapri Monk', desc: 'Resisted your first impulse buy' },
  { id: 'dodger', emoji: '🛡️', title: 'Impulse Dodger', desc: 'Resisted 3+ impulse purchases' },
  { id: 'streak_3', emoji: '🔥', title: '3-Day Monk Streak', desc: '3 consecutive days of self-control' },
  { id: 'saver_10k', emoji: '👑', title: '₹10K Certified Saver', desc: 'Saved ₹10,000+ total across modes' },
  { id: 'boss_slayer', emoji: '⚡', title: 'Boss Slayer', desc: 'Caught the 10-Stage Surprise Me Boss' },
];

function getTodayDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function getStreakState() {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          streakDays: Number(parsed.streakDays) || 0,
          lastResistDate: parsed.lastResistDate || null,
          totalResists: Number(parsed.totalResists) || 0,
          badges: Array.isArray(parsed.badges) ? parsed.badges : [],
        };
      }
    }
  } catch {
    // Ignore
  }
  return { streakDays: 0, lastResistDate: null, totalResists: 0, badges: [] };
}

function saveStreakState(state) {
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function recordResistAction({ totalSavedInr, bossDefeated = false } = {}) {
  const prev = getStreakState();
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();

  let nextStreak = prev.streakDays;
  if (prev.lastResistDate === today) {
    nextStreak = Math.max(1, prev.streakDays);
  } else if (prev.lastResistDate === yesterday) {
    nextStreak = prev.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  const nextResists = prev.totalResists + (bossDefeated ? 0 : 1);
  const badgeSet = new Set(prev.badges);

  if (nextResists >= 1) badgeSet.add('tapri_monk');
  if (nextResists >= 3) badgeSet.add('dodger');
  if (nextStreak >= 3) badgeSet.add('streak_3');
  if (typeof totalSavedInr === 'number' && totalSavedInr >= 10000) badgeSet.add('saver_10k');
  if (bossDefeated) badgeSet.add('boss_slayer');

  const next = {
    streakDays: nextStreak,
    lastResistDate: today,
    totalResists: nextResists,
    badges: [...badgeSet],
  };
  saveStreakState(next);
  return next;
}
