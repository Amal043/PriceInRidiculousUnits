import { classifyServerError, getDb, parseRequestBody } from './_db.js';
import { verifyAuthHeader } from './_auth.js';

async function getSortedBoard(scoresCol) {
  // Only compare real registered users (exclude any legacy seed-* records)
  return scoresCol
    .find({ id: { $not: /^seed-/ } }, { projection: { _id: 0 } })
    .sort({ bestTime: 1 })
    .limit(50)
    .toArray();
}

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const scoresCol = db.collection('scores');

    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const type = url.searchParams.get('type');

      if (type === 'city' || type === 'college') {
        const groupField = type === 'city' ? '$city' : '$college';
        const feedCol = db.collection('impulse_feed');
        const rankings = await feedCol
          .aggregate([
            {
              $match: {
                action: 'resisted',
                [type]: { $exists: true, $nin: ['', null] },
              },
            },
            {
              $group: {
                _id: groupField,
                totalSaved: { $sum: '$priceInINR' },
                resistsCount: { $sum: 1 },
              },
            },
            { $sort: { totalSaved: -1 } },
            { $limit: 10 },
            {
              $project: {
                _id: 0,
                name: '$_id',
                totalSaved: 1,
                resistsCount: 1,
              },
            },
          ])
          .toArray();

        return res.status(200).json({ rankings, type });
      }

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
