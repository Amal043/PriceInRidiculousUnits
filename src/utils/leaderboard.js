const USERS_KEY = 'worthit_users_v1';
const SESSION_KEY = 'worthit_session_v1';
const TOKEN_KEY = 'worthit_auth_token_v1';
const SCORES_KEY = 'worthit_leaderboard_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function getLocalLeaderboard() {
  const existing = readJson(SCORES_KEY, []);
  if (!Array.isArray(existing)) return [];
  return existing
    .filter((entry) => entry && typeof entry.id === 'string' && !entry.id.startsWith('seed-'))
    .sort((a, b) => a.bestTime - b.bestTime);
}

export function getCurrentUser() {
  return readJson(SESSION_KEY, null);
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function logoutUser() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore
  }
}

export async function fetchLeaderboard() {
  try {
    const res = await fetch('/api/leaderboard');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.board)) return data.board;
    }
  } catch {
    // Fallback to localStorage in offline/plain-vite mode
  }
  return getLocalLeaderboard();
}

export async function registerUser({ username, password, avatar }) {
  const cleanName = username.trim();
  if (!cleanName || cleanName.length < 2) {
    return { error: 'Username must be at least 2 characters.' };
  }
  if (!password || password.length < 4) {
    return { error: 'Password must be at least 4 characters.' };
  }

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: cleanName, password, avatar }),
    });

    if (res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || `Registration failed (HTTP ${res.status}).` };
      writeJson(SESSION_KEY, data.user);
      if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
      return { user: data.user };
    }
  } catch {
    // Fallback to localStorage if API is unavailable
  }

  const users = readJson(USERS_KEY, []);
  const exists = users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase());
  if (exists) {
    return { error: 'Username already taken! Try logging in.' };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    username: cleanName,
    password,
    avatar: avatar || '😎',
  };

  writeJson(USERS_KEY, [...users, newUser]);
  const session = { id: newUser.id, username: newUser.username, avatar: newUser.avatar };
  writeJson(SESSION_KEY, session);
  return { user: session };
}

export async function loginUser({ username, password }) {
  const cleanName = username.trim();

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: cleanName, password }),
    });

    if (res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || `Login failed (HTTP ${res.status}).` };
      writeJson(SESSION_KEY, data.user);
      if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
      return { user: data.user };
    }
  } catch {
    // Fallback to localStorage if API is unavailable
  }

  const users = readJson(USERS_KEY, []);
  const found = users.find(
    (u) => u.username.toLowerCase() === cleanName.toLowerCase() && u.password === password
  );

  if (!found) {
    return { error: 'Invalid username or password.' };
  }

  const session = { id: found.id, username: found.username, avatar: found.avatar };
  writeJson(SESSION_KEY, session);
  return { user: session };
}

export async function submitScore(user, timeSeconds, badge = 'Certified Impulse Goblin') {
  if (!user || typeof timeSeconds !== 'number' || timeSeconds <= 0) {
    return fetchLeaderboard();
  }

  const token = getAuthToken();
  if (token) {
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ timeSeconds, badge }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.board)) return data.board;
      }
    } catch {
      // Fallback below
    }
  }

  const board = getLocalLeaderboard();
  const idx = board.findIndex((entry) => entry.id === user.id || entry.username === user.username);
  const rounded = Number(timeSeconds.toFixed(2));

  if (idx >= 0) {
    if (rounded < board[idx].bestTime) {
      board[idx] = {
        ...board[idx],
        bestTime: rounded,
        avatar: user.avatar,
        badge,
      };
    }
  } else {
    board.push({
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      bestTime: rounded,
      badge,
    });
  }

  const sorted = [...board].sort((a, b) => a.bestTime - b.bestTime);
  writeJson(SCORES_KEY, sorted);
  return sorted;
}
