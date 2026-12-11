import { classifyServerError, getDb, parseRequestBody } from './_db.js';
import { verifyAuthHeader } from './_auth.js';

const SEEDED_PLAYERS = [
  { id: 'seed-1', username: 'SpeedrunRohan', avatar: '⚡', bestTime: 4.12, badge: 'Speedrun Menace' },
  { id: 'seed-2', username: 'ChaiAddict_99', avatar: '☕', bestTime: 5.08, badge: 'Tapri Legend' },
  { id: 'seed-3', username: 'WheyGoblin', avatar: '💪', bestTime: 5.94, badge: 'Anabolic Clicker' },
  { id: 'seed-4', username: 'ZomatoAt2AM', avatar: '🍕', bestTime: 6.85, badge: 'Certified Impulse Goblin' },
  { id: 'seed-5', username: 'EMISurvivor', avatar: '💀', bestTime: 8.17, badge: 'Wallet Warrior' },
  { id: 'seed-6', username: 'MomoHunter', avatar: '🥟', bestTime: 9.63, badge: 'Chutney Bandit' },
  { id: 'seed-7', username: 'DadChecksUPI', avatar: '🩴', bestTime: 11.4, badge: 'Brave Soul' },
  { id: 'seed-8', username: 'WindowShopper', avatar: '🛍️', bestTime: 13.85, badge: 'Casual Clicker' },
];

async function getSortedBoard(scoresCol) {
  const count = await scoresCol.countDocuments();
  if (count === 0) {
    await scoresCol.insertMany(SEEDED_PLAYERS.map((p) => ({ ...p, updatedAt: new Date() })));
  }
  return scoresCol
    .find({}, { projection: { _id: 0 } })
    .sort({ bestTime: 1 })
    .limit(50)
    .toArray();
}

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const scoresCol = db.collection('scores');

    if (req.method === 'GET') {
      const board = await getSortedBoard(scoresCol);
      return res.status(200).json({ board });
    }

    if (req.method === 'POST') {
      const authUser = verifyAuthHeader(req);
      if (!authUser) {
        return res.status(401).json({ error: 'Unauthorized. Please log in.' });
      }

      const body = await parseRequestBody(req);
      const { timeSeconds, badge } = body;
      if (
        typeof timeSeconds !== 'number' ||
        !Number.isFinite(timeSeconds) ||
        timeSeconds <= 0.5 ||
        timeSeconds > 600
      ) {
        return res.status(400).json({ error: 'Invalid speedrun time.' });
      }

      const rounded = Number(timeSeconds.toFixed(2));
      const cleanBadge =
        typeof badge === 'string' && badge.trim()
          ? badge.trim().slice(0, 40)
          : 'Certified Impulse Goblin';

      const existing = await scoresCol.findOne({ id: authUser.id });
      if (!existing) {
        await scoresCol.insertOne({
          id: authUser.id,
          username: authUser.username,
          avatar: authUser.avatar,
          bestTime: rounded,
          badge: cleanBadge,
          updatedAt: new Date(),
        });
      } else if (rounded < existing.bestTime) {
        await scoresCol.updateOne(
          { id: authUser.id },
          {
            $set: {
              bestTime: rounded,
              avatar: authUser.avatar,
              badge: cleanBadge,
              updatedAt: new Date(),
            },
          }
        );
      }

      const board = await getSortedBoard(scoresCol);
      return res.status(200).json({ board });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Leaderboard error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
