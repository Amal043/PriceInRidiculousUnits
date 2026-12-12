import { getAuthToken } from './leaderboard';
import { getWeeklyRaidKey } from './xpSystem';

export async function fetchWeeklyRaid() {
  const weekKey = getWeeklyRaidKey();
  try {
    const res = await fetch(`/api/arena?action=raid&weekKey=${encodeURIComponent(weekKey)}`);
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.raid) return { raid: data.raid, error: '' };
    return { raid: null, error: data.error || 'Boss Raid unavailable.' };
  } catch {
    return { raid: null, error: 'Could not reach Boss Raid server.' };
  }
}

export async function hitWeeklyRaid(damageInr) {
  const weekKey = getWeeklyRaidKey();
  try {
    const res = await fetch('/api/arena', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'raid_hit', weekKey, damageInr }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.raid) return { raid: data.raid, error: '' };
    return { raid: null, error: data.error || 'Could not log raid damage.' };
  } catch {
    return { raid: null, error: 'Network error.' };
  }
}

export async function createFriendDuel({ creatorName, creatorScore, seed, roastSticker }) {
  try {
    const res = await fetch('/api/arena', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'duel_create',
        creatorName,
        creatorScore,
        seed,
        roastSticker,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.duel) return { duel: data.duel, error: '' };
    return { duel: null, error: data.error || 'Could not create duel.' };
  } catch {
    return { duel: null, error: 'Network error creating duel.' };
  }
}

export async function fetchFriendDuel(duelId) {
  try {
    const res = await fetch(`/api/arena?action=duel&duelId=${encodeURIComponent(duelId)}`);
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.duel) return { duel: data.duel, error: '' };
    return { duel: null, error: data.error || 'Duel not found.' };
  } catch {
    return { duel: null, error: 'Network error loading duel.' };
  }
}

export async function completeFriendDuel({ duelId, challengerName, challengerScore }) {
  try {
    const res = await fetch('/api/arena', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'duel_complete',
        duelId,
        challengerName,
        challengerScore,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.duel) return { duel: data.duel, error: '' };
    return { duel: null, error: data.error || 'Could not complete duel.' };
  } catch {
    return { duel: null, error: 'Network error completing duel.' };
  }
}

export async function fetchArenaAnnouncements() {
  try {
    const res = await fetch('/api/arena?action=announcements');
    const data = await res.json().catch(() => ({}));
    if (res.ok && Array.isArray(data.announcements)) return data.announcements;
  } catch {
    // Ignore
  }
  return [];
}

export async function postArenaAnnouncement(message) {
  const token = getAuthToken();
  if (!token) return;
  try {
    await fetch('/api/arena', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: 'announce', message }),
    });
  } catch {
    // Ignore
  }
}

export async function fetchReferralStats(username) {
  if (!username) return null;
  try {
    const res = await fetch(`/api/arena?action=referrals&username=${encodeURIComponent(username)}`);
    if (res.ok) return await res.json();
  } catch {
    // Ignore
  }
  return null;
}

export async function syncXpToServer(totalXp, level) {
  const token = getAuthToken();
  if (!token) return;
  try {
    await fetch('/api/arena', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: 'sync_xp', totalXp, level }),
    });
  } catch {
    // Ignore
  }
}
