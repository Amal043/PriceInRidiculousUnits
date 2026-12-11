import { getIstDateKey } from './istTime';

export const DAILY_MUTATIONS = [
  {
    id: 'TINY',
    emoji: '🐜',
    title: 'Tiny Target',
    desc: '20% smaller target all round!',
    scaleFactor: 0.8,
    decoyCount: 4,
    radarRadius: 110,
    shieldHp: 3,
    spinny: false,
  },
  {
    id: 'DECOY_X2',
    emoji: '👯',
    title: 'Decoy Swarm',
    desc: 'Stage 4 spawns 6 fake clones!',
    scaleFactor: 1,
    decoyCount: 6,
    radarRadius: 110,
    shieldHp: 3,
    spinny: false,
  },
  {
    id: 'TURBO_RADAR',
    emoji: '⚡',
    title: 'Turbo Radar',
    desc: '155px proximity dodge radar!',
    scaleFactor: 1,
    decoyCount: 4,
    radarRadius: 155,
    shieldHp: 3,
    spinny: false,
  },
  {
    id: 'IRON_SHIELD',
    emoji: '🛡️',
    title: 'Iron Boss',
    desc: 'Stage 9 shield has 5 HP!',
    scaleFactor: 1,
    decoyCount: 4,
    radarRadius: 110,
    shieldHp: 5,
    spinny: false,
  },
  {
    id: 'SPINNY',
    emoji: '🌪️',
    title: 'Dizzy Spin',
    desc: 'Boss wobbles & spins while fleeing!',
    scaleFactor: 1,
    decoyCount: 4,
    radarRadius: 115,
    shieldHp: 3,
    spinny: true,
  },
];

export const VALID_MUTATION_IDS = new Set(DAILY_MUTATIONS.map((m) => m.id));

export function getTodayBossMutation() {
  const dateKey = getIstDateKey();
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 100000;
  }
  const mut = DAILY_MUTATIONS[hash % DAILY_MUTATIONS.length];
  return { ...mut, dateKey };
}
