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
];

const VALID_SKIN_IDS = new Set(SKINS.map((s) => s.id));

export function getSavedSkin() {
  try {
    const raw = localStorage.getItem(SKIN_STORAGE_KEY);
    return VALID_SKIN_IDS.has(raw) ? raw : 'neobrutal';
  } catch {
    return 'neobrutal';
  }
}

export function getUnlockedSkins() {
  try {
    const raw = localStorage.getItem(UNLOCKED_SKINS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : ['neobrutal'];
    if (!Array.isArray(parsed)) return ['neobrutal'];
    const filtered = parsed.filter((id) => VALID_SKIN_IDS.has(id));
    return filtered.includes('neobrutal') ? filtered : ['neobrutal', ...filtered];
  } catch {
    return ['neobrutal'];
  }
}

export function applySkinToDocument(skinId) {
  if (typeof document === 'undefined') return;
  const safeId = VALID_SKIN_IDS.has(skinId) ? skinId : 'neobrutal';
  document.documentElement.setAttribute('data-theme', safeId);
}
