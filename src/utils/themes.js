export const SKIN_STORAGE_KEY = 'worthit_skin_v1';
export const UNLOCKED_SKINS_STORAGE_KEY = 'worthit_unlocked_skins_v1';

export const SKINS = [
  {
    id: 'neobrutal',
    name: 'Neo-Brutalist',
    emoji: '🎨',
    description: 'Crisp #FAFAFA canvas, bold borders & hard shadows',
    unlockHint: 'Default skin',
  },
  {
    id: 'win95',
    name: 'Windows 95 Retro',
    emoji: '💾',
    description: 'Classic #008080 teal desktop & beveled #C0C0C0 windows',
    unlockHint: 'Win Arcade Game or click "You Convinced Me" in Battle Mode',
  },
  {
    id: 'hacker',
    name: 'Hacker Terminal',
    emoji: '👾',
    description: 'Pitch-black CRT scanlines & #00FF41 phosphor green',
    unlockHint: 'Catch the 7-Stage Runaway "Surprise Me" Boss',
  },
];

export function getSavedSkin() {
  try {
    const raw = localStorage.getItem(SKIN_STORAGE_KEY);
    return SKINS.some((s) => s.id === raw) ? raw : 'neobrutal';
  } catch {
    return 'neobrutal';
  }
}

export function getUnlockedSkins() {
  try {
    const raw = localStorage.getItem(UNLOCKED_SKINS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : ['neobrutal'];
    return Array.isArray(parsed) && parsed.includes('neobrutal') ? parsed : ['neobrutal'];
  } catch {
    return ['neobrutal'];
  }
}

export function applySkinToDocument(skinId) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', skinId);
}
