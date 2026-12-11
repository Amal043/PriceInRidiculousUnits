const DEMO_FEED_KEY = 'worthit_real_local_feed_v1';
const DEMO_SQUADS_KEY = 'worthit_demo_squads_v1';
export const USER_LOCATION_KEY = 'worthit_user_location_v1';

function readDemoFeed() {
  try {
    const raw = localStorage.getItem(DEMO_FEED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

function writeDemoFeed(items) {
  try {
    localStorage.setItem(DEMO_FEED_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore
  }
}

export function getSavedUserLocation() {
  try {
    const raw = localStorage.getItem(USER_LOCATION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  return { city: 'Pune', college: 'COEP Pune' };
}

export function saveUserLocation(loc) {
  try {
    localStorage.setItem(USER_LOCATION_KEY, JSON.stringify(loc));
  } catch {
    // Ignore
  }
}

export async function fetchImpulseFeed() {
  try {
    const res = await fetch('/api/feed');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.feed)) {
        return { feed: data.feed, isDemo: false };
      }
    }
  } catch {
    // Fallback
  }
  return { feed: readDemoFeed(), isDemo: true };
}

export async function postImpulseEntry(payload) {
  try {
    const res = await fetch('/api/feed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.entry) return { entry: data.entry, isDemo: false };
    }
  } catch {
    // Fallback
  }

  const newEntry = {
    id: `demo-${Date.now()}`,
    ...payload,
    respectCount: 0,
    clownCount: 0,
    createdAt: new Date().toISOString(),
  };
  const current = readDemoFeed();
  writeDemoFeed([newEntry, ...current]);
  return { entry: newEntry, isDemo: true };
}

export async function reactToFeedEntry(id, reaction) {
  try {
    const res = await fetch('/api/feed', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, reaction }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.entry) return { entry: data.entry, isDemo: false };
    }
  } catch {
    // Fallback
  }

  const current = readDemoFeed();
  const updated = current.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      respectCount: reaction === 'respect' ? item.respectCount + 1 : item.respectCount,
      clownCount: reaction === 'clown' ? item.clownCount + 1 : item.clownCount,
    };
  });
  writeDemoFeed(updated);
  return { entry: updated.find((i) => i.id === id), isDemo: true };
}

export async function fetchBrokeOMeter(type) {
  try {
    const res = await fetch(`/api/leaderboard?type=${encodeURIComponent(type)}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.rankings)) {
        return { rankings: data.rankings, isDemo: false };
      }
    }
  } catch {
    // Fallback
  }

  // Aggregate from demo feed
  const feed = readDemoFeed().filter((e) => e.action === 'resisted');
  const map = new Map();
  for (const e of feed) {
    const key = (type === 'city' ? e.city : e.college) || '';
    if (!key) continue;
    const prev = map.get(key) || { name: key, totalSaved: 0, resistsCount: 0 };
    prev.totalSaved += Number(e.priceInINR) || 0;
    prev.resistsCount += 1;
    map.set(key, prev);
  }
  const rankings = [...map.values()]
    .sort((a, b) => b.totalSaved - a.totalSaved)
    .slice(0, 10);

  return { rankings, isDemo: true };
}

// Squads API with localStorage demo fallback
function readDemoSquads() {
  try {
    const raw = localStorage.getItem(DEMO_SQUADS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeDemoSquads(map) {
  try {
    localStorage.setItem(DEMO_SQUADS_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export async function createHostelSquad({ squadName, memberName }) {
  try {
    const res = await fetch('/api/squads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', squadName, memberName }),
    });
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Could not create squad.' };
      return { squad: data.squad, isDemo: false };
    }
  } catch {
    // Fallback
  }

  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) code += letters[Math.floor(Math.random() * letters.length)];
  const squad = {
    code,
    squadName: squadName.trim() || 'Hostel Legends',
    members: [{ name: memberName.trim() || 'Roommate', totalSaved: 0, resistsCount: 0 }],
    createdAt: new Date().toISOString(),
  };
  const map = readDemoSquads();
  map[code] = squad;
  writeDemoSquads(map);
  return { squad, isDemo: true };
}

export async function joinHostelSquad({ code, memberName }) {
  const cleanCode = code.trim().toUpperCase();
  try {
    const res = await fetch('/api/squads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join', code: cleanCode, memberName }),
    });
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Could not join squad.' };
      return { squad: data.squad, isDemo: false };
    }
  } catch {
    // Fallback
  }

  const map = readDemoSquads();
  const squad = map[cleanCode];
  if (!squad) return { error: `Squad "${cleanCode}" not found.` };
  const cleanMember = memberName.trim() || 'Roommate';
  if (!squad.members.some((m) => m.name.toLowerCase() === cleanMember.toLowerCase())) {
    squad.members.push({ name: cleanMember, totalSaved: 0, resistsCount: 0 });
  }
  squad.members.sort((a, b) => b.totalSaved - a.totalSaved);
  writeDemoSquads(map);
  return { squad, isDemo: true };
}

export async function fetchHostelSquad(code) {
  const cleanCode = code.trim().toUpperCase();
  try {
    const res = await fetch(`/api/squads?code=${encodeURIComponent(cleanCode)}`);
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Squad not found.' };
      return { squad: data.squad, isDemo: false };
    }
  } catch {
    // Fallback
  }
  const map = readDemoSquads();
  const squad = map[cleanCode];
  if (!squad) return { error: `Squad "${cleanCode}" not found.` };
  return {
    squad: { ...squad, members: [...squad.members].sort((a, b) => b.totalSaved - a.totalSaved) },
    isDemo: true,
  };
}

export async function logSquadResist({ code, memberName, amountInINR }) {
  const cleanCode = code.trim().toUpperCase();
  try {
    const res = await fetch('/api/squads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: cleanCode, memberName, amountInINR }),
    });
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Could not log resist.' };
      return { squad: data.squad, isDemo: false };
    }
  } catch {
    // Fallback
  }

  const map = readDemoSquads();
  const squad = map[cleanCode];
  if (!squad) return { error: `Squad "${cleanCode}" not found.` };
  const idx = squad.members.findIndex((m) => m.name.toLowerCase() === memberName.toLowerCase());
  if (idx >= 0) {
    squad.members[idx].totalSaved += Math.round(amountInINR);
    squad.members[idx].resistsCount += 1;
  } else {
    squad.members.push({ name: memberName, totalSaved: Math.round(amountInINR), resistsCount: 1 });
  }
  squad.members.sort((a, b) => b.totalSaved - a.totalSaved);
  writeDemoSquads(map);
  return { squad, isDemo: true };
}

// Group Polls API with localStorage fallback (zero fake votes)
const LOCAL_POLLS_KEY = 'worthit_local_polls_v1';

function readLocalPolls() {
  try {
    const raw = localStorage.getItem(LOCAL_POLLS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalPolls(map) {
  try {
    localStorage.setItem(LOCAL_POLLS_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export async function createGroupPoll({ item, priceInINR, currency, creator }) {
  try {
    const res = await fetch('/api/polls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item, priceInINR, currency, creator }),
    });
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Could not create poll.' };
      return { poll: data.poll, isDemo: false };
    }
  } catch {
    // Fallback
  }

  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let pollId = '';
  for (let i = 0; i < 6; i++) pollId += chars[Math.floor(Math.random() * chars.length)];
  const poll = {
    pollId,
    item: item || 'Impulse Purchase',
    priceInINR: Math.round(priceInINR),
    currency,
    creator: creator || 'A Friend',
    buyVotes: 0,
    saveVotes: 0,
    createdAt: new Date().toISOString(),
  };
  const map = readLocalPolls();
  map[pollId] = poll;
  writeLocalPolls(map);
  return { poll, isDemo: true };
}

export async function fetchGroupPoll(pollId) {
  const cleanId = String(pollId || '').trim().toLowerCase();
  try {
    const res = await fetch(`/api/polls?pollId=${encodeURIComponent(cleanId)}`);
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Poll not found.' };
      return { poll: data.poll, isDemo: false };
    }
  } catch {
    // Fallback
  }
  const map = readLocalPolls();
  if (!map[cleanId]) return { error: 'Poll not found.' };
  return { poll: map[cleanId], isDemo: true };
}

export async function voteGroupPoll({ pollId, vote }) {
  const cleanId = String(pollId || '').trim().toLowerCase();
  try {
    const res = await fetch('/api/polls', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pollId: cleanId, vote }),
    });
    if (res.status !== 404 && res.status !== 500) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || 'Could not record vote.' };
      return { poll: data.poll, isDemo: false };
    }
  } catch {
    // Fallback
  }
  const map = readLocalPolls();
  const poll = map[cleanId];
  if (!poll) return { error: 'Poll not found.' };
  if (vote === 'buy') poll.buyVotes += 1;
  else poll.saveVotes += 1;
  writeLocalPolls(map);
  return { poll, isDemo: true };
}
