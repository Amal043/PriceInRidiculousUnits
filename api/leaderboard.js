import { classifyServerError, getDb, parseRequestBody } from './_db.js';
import { verifyAuthHeader } from './_auth.js';

const VALID_MUTATIONS = new Set(['TINY', 'DECOY_X2', 'TURBO_RADAR', 'IRON_SHIELD', 'SPINNY']);

async function getSortedBoard(scoresCol) {
  // Only compare real registered users (exclude any legacy seed-* records)
  return scoresCol
    .find({ id: { $not: /^seed-/ } }, { projection: { _id: 0 } })
    .sort({ bestTime: 1 })
    .limit(50)
    .toArray();
}

async function getDailyBoard(dailyCol, dateKey) {
  return dailyCol
    .find({ date: dateKey, id: { $not: /^seed-/ } }, { projection: { _id: 0 } })
    .sort({ bestTime: 1 })
    .limit(25)
    .toArray();
}

async function getArcadeBoard(arcadeCol) {
  return arcadeCol
    .find({ id: { $not: /^seed-/ } }, { projection: { _id: 0 } })
    .sort({ totalArcadeSavedInr: -1, bestRoundSavedInr: -1 })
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
      const scope = url.searchParams.get('scope');

      if (scope === 'daily') {
        const rawDate = (url.searchParams.get('date') || '').trim();
        const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
          ? rawDate
          : new Date().toISOString().slice(0, 10);
        const dailyCol = db.collection('daily_scores');
        const board = await getDailyBoard(dailyCol, dateKey);
        return res.status(200).json({ board, date: dateKey });
      }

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

      if (type === 'arcade') {
        const arcadeCol = db.collection('arcade_scores');
        const board = await getArcadeBoard(arcadeCol);
        return res.status(200).json({ board, type: 'arcade' });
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

      if (body.type === 'arcade') {
        const rawSaved = Number(body.savedInr);
        const rawCancelled = Number(body.cancelledCount);
        const rawCombo = Number(body.bestCombo);

        if (
          !Number.isFinite(rawSaved) ||
          rawSaved < 0 ||
          rawSaved > 500000 ||
          !Number.isFinite(rawCancelled) ||
          rawCancelled < 0 ||
          rawCancelled > 500 ||
          !Number.isFinite(rawCombo) ||
          rawCombo < 1 ||
          rawCombo > 100
        ) {
          return res.status(400).json({ error: 'Invalid arcade score values.' });
        }

        const savedInr = Math.round(rawSaved);
        const cancelledCount = Math.round(rawCancelled);
        const bestCombo = Math.round(rawCombo);
        const unitName =
          typeof body.unitName === 'string' && body.unitName.trim()
            ? body.unitName.trim().slice(0, 40)
            : 'Impulse Unit';
        const unitEmoji =
          typeof body.unitEmoji === 'string' && body.unitEmoji.trim()
            ? body.unitEmoji.trim().slice(0, 8)
            : '🎮';

        const arcadeCol = db.collection('arcade_scores');
        await arcadeCol.updateOne(
          { id: authUser.id },
          {
            $set: {
              id: authUser.id,
              username: authUser.username,
              avatar: authUser.avatar,
              lastUnitName: unitName,
              lastUnitEmoji: unitEmoji,
              updatedAt: new Date(),
            },
            $inc: {
              totalArcadeSavedInr: savedInr,
              totalCancelled: cancelledCount,
              gamesPlayed: 1,
            },
            $max: {
              bestRoundSavedInr: savedInr,
              bestCombo,
            },
          },
          { upsert: true }
        );

        const board = await getArcadeBoard(arcadeCol);
        return res.status(200).json({ board, type: 'arcade' });
      }

      const { timeSeconds, badge, mutationDate, mutationId } = body;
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

      if (type === 'arcade') {
        const arcadeCol = db.collection('arcade_scores');
        const board = await getArcadeBoard(arcadeCol);
        return res.status(200).json({ board, type: 'arcade' });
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
