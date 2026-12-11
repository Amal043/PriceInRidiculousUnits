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
    id: 'robotic',
    name: 'Robotic Mecha HUD',
    emoji: '🤖',
    description: 'Gunmetal chassis, cyber-cyan telemetry grid & HUD glow',
    unlockHint: 'Unlocked for Mecha testing',
  },
  {
    id: 'ancient',
    name: 'Ancient Scroll',
    emoji: '🏛️',
    description: 'Aged parchment, classical serif ink & bronze stone borders',
    unlockHint: 'Unlocked for Ancient World testing',
  },
  {
    id: 'synthwave',
    name: 'Synthwave Arcade',
    emoji: '🕹️',
    description: 'Midnight violet 80s grid, neon magenta & electric cyan',
    unlockHint: 'Unlocked for Arcade testing',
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
    unlockHint: 'Catch the 10-Stage Runaway "Surprise Me" Boss',
  },
];

const DEFAULT_UNLOCKED = ['neobrutal', 'robotic', 'ancient', 'synthwave'];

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
    const parsed = raw ? JSON.parse(raw) : DEFAULT_UNLOCKED;
    if (!Array.isArray(parsed)) return [...DEFAULT_UNLOCKED];
    return [...new Set([...DEFAULT_UNLOCKED, ...parsed])];
  } catch {
    return [...DEFAULT_UNLOCKED];
  }
}

export function applySkinToDocument(skinId) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', skinId);
}
