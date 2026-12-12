import { classifyServerError, getDb, parseRequestBody } from './_db.js';
import { verifyAuthHeader } from './_auth.js';

const WEEKLY_RAID_HP = 5000000; // ₹50,00,000 Sale Monster HP

function generateDuelId() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default async function handler(req, res) {
  try {
    const db = await getDb();

    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const action = (url.searchParams.get('action') || '').trim();

      if (action === 'raid') {
        const rawWeek = (url.searchParams.get('weekKey') || '').trim();
        const weekKey = /^raid-\d{4}-\d{2}-\d{2}$/.test(rawWeek)
          ? rawWeek
          : `raid-${new Date().toISOString().slice(0, 10)}`;

        const raidCol = db.collection('boss_raid');
        let raid = await raidCol.findOne({ weekKey }, { projection: { _id: 0 } });
        if (!raid) {
          raid = {
            weekKey,
            monsterName: 'The Great Indian Flash-Sale Monster',
            totalHp: WEEKLY_RAID_HP,
            damageDealt: 0,
            contributorsCount: 0,
            createdAt: new Date(),
          };
          await raidCol.insertOne(raid);
        }
        return res.status(200).json({ raid });
      }

      if (action === 'duel') {
        const duelId = (url.searchParams.get('duelId') || '').trim().toLowerCase();
        if (!/^[a-z0-9]{4,12}$/.test(duelId)) {
          return res.status(400).json({ error: 'Valid duelId is required.' });
        }
        const duel = await db.collection('duels').findOne({ duelId }, { projection: { _id: 0 } });
        if (!duel) {
          return res.status(404).json({ error: 'Duel not found.' });
        }
        return res.status(200).json({ duel });
      }

      if (action === 'announcements') {
        const events = await db
          .collection('arena_events')
          .find({}, { projection: { _id: 0 } })
          .sort({ createdAt: -1 })
          .limit(8)
          .toArray();
        return res.status(200).json({ announcements: events });
      }

      if (action === 'referrals') {
        const username = (url.searchParams.get('username') || '').trim().toLowerCase();
        if (!username) {
          return res.status(400).json({ error: 'Username required.' });
        }
        const user = await db
          .collection('users')
          .findOne(
            { usernameLower: username },
            { projection: { _id: 0, referralCount: 1, totalXp: 1, level: 1 } }
          );
        return res.status(200).json({
          referralCount: Number(user?.referralCount) || 0,
          totalXp: Number(user?.totalXp) || 0,
          level: Number(user?.level) || 1,
        });
      }

      return res.status(400).json({ error: 'Unsupported GET action.' });
    }

    if (req.method === 'POST') {
      const body = await parseRequestBody(req);
      const { action } = body;

      if (action === 'raid_hit') {
        const weekKey =
          typeof body.weekKey === 'string' && /^raid-\d{4}-\d{2}-\d{2}$/.test(body.weekKey.trim())
            ? body.weekKey.trim()
            : `raid-${new Date().toISOString().slice(0, 10)}`;
        const damageInr = Number(body.damageInr);
        if (!Number.isFinite(damageInr) || damageInr <= 0 || damageInr > 10000000) {
          return res.status(400).json({ error: 'Valid damageInr required.' });
        }

        const rounded = Math.round(damageInr);
        const raidCol = db.collection('boss_raid');
        const updated = await raidCol.findOneAndUpdate(
          { weekKey },
          {
            $setOnInsert: {
              weekKey,
              monsterName: 'The Great Indian Flash-Sale Monster',
              totalHp: WEEKLY_RAID_HP,
              createdAt: new Date(),
            },
            $inc: {
              damageDealt: rounded,
              contributorsCount: 1,
            },
          },
          { upsert: true, returnDocument: 'after', projection: { _id: 0 } }
        );
        return res.status(200).json({ raid: updated });
      }

      if (action === 'duel_create') {
        const creatorName =
          typeof body.creatorName === 'string' && body.creatorName.trim()
            ? body.creatorName.trim().slice(0, 24)
            : 'Challenger';
        const creatorScore = Number(body.creatorScore);
        const seed = Number(body.seed);
        const roastSticker =
          typeof body.roastSticker === 'string' && body.roastSticker.trim()
            ? body.roastSticker.trim().slice(0, 32)
            : 'Pay Up in Momos 🥟';

        if (
          !Number.isFinite(creatorScore) ||
          creatorScore < 0 ||
          creatorScore > 1000000 ||
          !Number.isFinite(seed)
        ) {
          return res.status(400).json({ error: 'Valid creatorScore and seed required.' });
        }

        const duelsCol = db.collection('duels');
        let duelId = generateDuelId();
        for (let i = 0; i < 5; i++) {
          const exists = await duelsCol.findOne({ duelId });
          if (!exists) break;
          duelId = generateDuelId();
        }

        const doc = {
          duelId,
          seed: Math.floor(seed),
          creatorName,
          creatorScore: Math.round(creatorScore),
          roastSticker,
          challengerName: null,
          challengerScore: null,
          winnerName: null,
          createdAt: new Date(),
        };
        await duelsCol.insertOne(doc);
        return res.status(201).json({ duel: doc });
      }

      if (action === 'announce') {
        const authUser = verifyAuthHeader(req);
        if (!authUser) {
          return res.status(401).json({ error: 'Unauthorized.' });
        }
        const message =
          typeof body.message === 'string' && body.message.trim()
            ? body.message.trim().slice(0, 90)
            : '';
        if (!message) {
          return res.status(400).json({ error: 'Message required.' });
        }
        const doc = {
          username: authUser.username,
          message,
          createdAt: new Date(),
        };
        await db.collection('arena_events').insertOne(doc);
        return res.status(201).json({ event: doc });
      }

      if (action === 'sync_xp') {
        const authUser = verifyAuthHeader(req);
        if (!authUser) {
          return res.status(401).json({ error: 'Unauthorized.' });
        }
        const totalXp = Number(body.totalXp);
        const level = Number(body.level);
        if (
          !Number.isFinite(totalXp) ||
          totalXp < 0 ||
          totalXp > 100000000 ||
          !Number.isFinite(level) ||
          level < 1 ||
          level > 100
        ) {
          return res.status(400).json({ error: 'Valid totalXp and level (1..100) required.' });
        }
        await db.collection('users').updateOne(
          { id: authUser.id },
          {
            $set: {
              totalXp: Math.round(totalXp),
              level: Math.floor(level),
              updatedAt: new Date(),
            },
          }
        );
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Unsupported POST action.' });
    }

    if (req.method === 'PATCH') {
      const body = await parseRequestBody(req);
      if (body.action === 'duel_complete') {
        const duelId = typeof body.duelId === 'string' ? body.duelId.trim().toLowerCase() : '';
        const challengerName =
          typeof body.challengerName === 'string' && body.challengerName.trim()
            ? body.challengerName.trim().slice(0, 24)
            : 'Friend';
        const challengerScore = Number(body.challengerScore);

        if (
          !/^[a-z0-9]{4,12}$/.test(duelId) ||
          !Number.isFinite(challengerScore) ||
          challengerScore < 0 ||
          challengerScore > 1000000
        ) {
          return res.status(400).json({ error: 'Valid duelId and challengerScore required.' });
        }

        const duelsCol = db.collection('duels');
        const existing = await duelsCol.findOne({ duelId });
        if (!existing) {
          return res.status(404).json({ error: 'Duel not found.' });
        }
        if (existing.challengerScore !== null) {
          return res.status(200).json({ duel: existing });
        }

        const rounded = Math.round(challengerScore);
        const winnerName =
          rounded > existing.creatorScore
            ? challengerName
            : rounded < existing.creatorScore
              ? existing.creatorName
              : 'Tie';

        const updated = await duelsCol.findOneAndUpdate(
          { duelId, challengerScore: null },
          {
            $set: {
              challengerName,
              challengerScore: rounded,
              winnerName,
              completedAt: new Date(),
            },
          },
          { returnDocument: 'after', projection: { _id: 0 } }
        );
        return res.status(200).json({ duel: updated || existing });
      }

      if (body.action === 'update_profile') {
        const authUser = verifyAuthHeader(req);
        if (!authUser) {
          return res.status(401).json({ error: 'Unauthorized.' });
        }
        const updates = { updatedAt: new Date() };
        if (typeof body.avatar === 'string' && body.avatar.trim()) {
          updates.avatar = body.avatar.trim().slice(0, 8);
        }
        if (typeof body.bio === 'string') {
          updates.bio = body.bio.trim().slice(0, 120);
        }
        if (body.profilePic === null) {
          updates.profilePic = null;
        } else if (
          typeof body.profilePic === 'string' &&
          body.profilePic.trim().length <= 45000 &&
          /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.profilePic.trim())
        ) {
          updates.profilePic = body.profilePic.trim();
        }
        await db.collection('users').updateOne({ id: authUser.id }, { $set: updates });
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Unsupported PATCH action.' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Arena API error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
