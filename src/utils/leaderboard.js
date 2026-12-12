const USERS_KEY = 'worthit_users_v1';
const SESSION_KEY = 'worthit_session_v1';
const TOKEN_KEY = 'worthit_auth_token_v1';
const SCORES_KEY = 'worthit_leaderboard_v1';
const DAILY_SCORES_KEY = 'worthit_daily_scores_v1';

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

export function processProfileImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || typeof file !== 'object') {
      reject(new Error('No file selected.'));
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      reject(new Error('Only PNG, JPG, or WebP images are allowed.'));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('Image must be under 2 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export async function updateUserProfile({ avatar, profilePic, bio }) {
  const current = getCurrentUser();
  if (!current) return { error: 'Not logged in.' };
  const updatedSession = {
    ...current,
    ...(avatar !== undefined ? { avatar } : {}),
    ...(profilePic !== undefined ? { profilePic } : {}),
    ...(bio !== undefined ? { bio } : {}),
  };
  writeJson(SESSION_KEY, updatedSession);

  const token = getAuthToken();
  if (token) {
    try {
      await fetch('/api/arena', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'update_profile',
          avatar: updatedSession.avatar,
          profilePic: updatedSession.profilePic,
          bio: updatedSession.bio,
        }),
      });
    } catch {
      // Ignore network error
    }
  }
  return { user: updatedSession };
}

export async function registerUser({
  username,
  password,
  avatar,
  profilePic = null,
  bio = '',
  referredBy = null,
}) {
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
      body: JSON.stringify({
        username: cleanName,
        password,
        avatar,
        profilePic,
        bio,
        referredBy,
      }),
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
    profilePic: profilePic || null,
    bio: bio || '',
  };

  writeJson(USERS_KEY, [...users, newUser]);
  const session = {
    id: newUser.id,
    username: newUser.username,
    avatar: newUser.avatar,
    profilePic: newUser.profilePic,
    bio: newUser.bio,
  };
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

export async function fetchDailyLeaderboard(dateKey) {
  const safeDate =
    typeof dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
      ? dateKey
      : new Date().toISOString().slice(0, 10);
  try {
    const res = await fetch(`/api/leaderboard?scope=daily&date=${encodeURIComponent(safeDate)}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.board)) return data.board;
    }
  } catch {
    // Fallback to localStorage in offline mode
  }
  const allDaily = readJson(DAILY_SCORES_KEY, {});
  const list = Array.isArray(allDaily?.[safeDate]) ? allDaily[safeDate] : [];
  return [...list].sort((a, b) => a.bestTime - b.bestTime);
}

export async function submitScore(
  user,
  timeSeconds,
  badge = 'Certified Impulse Goblin',
  mutationMeta = null
) {
  if (!user || typeof timeSeconds !== 'number' || timeSeconds <= 0) {
    return fetchLeaderboard();
  }

  const rounded = Number(timeSeconds.toFixed(2));
  const payload = {
    timeSeconds,
    badge,
    ...(mutationMeta?.mutationDate && mutationMeta?.mutationId
      ? {
          mutationDate: mutationMeta.mutationDate,
          mutationId: mutationMeta.mutationId,
        }
      : {}),
  };

  const token = getAuthToken();
  if (token) {
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.board)) return data.board;
      }
    } catch {
      // Fallback below
    }
  }

  if (mutationMeta?.mutationDate && mutationMeta?.mutationId) {
    const allDaily = readJson(DAILY_SCORES_KEY, {});
    const dayList = Array.isArray(allDaily[mutationMeta.mutationDate])
      ? [...allDaily[mutationMeta.mutationDate]]
      : [];
    const dIdx = dayList.findIndex(
      (entry) => entry.id === user.id || entry.username === user.username
    );
    if (dIdx >= 0) {
      if (rounded < dayList[dIdx].bestTime) {
        dayList[dIdx] = {
          ...dayList[dIdx],
          bestTime: rounded,
          avatar: user.avatar,
          badge,
        };
      }
    } else {
      dayList.push({
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        bestTime: rounded,
        badge,
        mutationId: mutationMeta.mutationId,
      });
    }
    allDaily[mutationMeta.mutationDate] = dayList.sort((a, b) => a.bestTime - b.bestTime);
    writeJson(DAILY_SCORES_KEY, allDaily);
  }

  const board = getLocalLeaderboard();
  const idx = board.findIndex((entry) => entry.id === user.id || entry.username === user.username);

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
