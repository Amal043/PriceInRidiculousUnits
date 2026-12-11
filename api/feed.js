import { ObjectId } from 'mongodb';
import { classifyServerError, connectToDatabase, parseRequestBody } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = await connectToDatabase();
    const feedCol = db.collection('impulse_feed');

    if (req.method === 'GET') {
      const items = await feedCol
        .find({})
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray();

      const serialized = items.map((doc) => ({
        ...doc,
        id: String(doc._id),
        _id: undefined,
      }));
      return res.status(200).json({ feed: serialized });
    }

    if (req.method === 'POST') {
      const body = await parseRequestBody(req);
      const item = typeof body.item === 'string' ? body.item.trim().slice(0, 60) : '';
      const priceInINR = Number(body.priceInINR);
      const city = typeof body.city === 'string' ? body.city.trim().slice(0, 40) : '';
      const state = typeof body.state === 'string' ? body.state.trim().slice(0, 40) : '';
      const college = typeof body.college === 'string' ? body.college.trim().slice(0, 60) : '';
      const action = body.action === 'bought' ? 'bought' : 'resisted';
      const username =
        typeof body.username === 'string' && body.username.trim()
          ? body.username.trim().slice(0, 24)
          : 'Someone';

      if (!item || !Number.isFinite(priceInINR) || priceInINR <= 0 || priceInINR > 100000000) {
        return res.status(400).json({ error: 'Valid item and reasonable positive priceInINR are required.' });
      }

      const doc = {
        item,
        priceInINR: Math.round(priceInINR),
        city: city || 'India',
        state,
        college,
        action,
        username,
        respectCount: 0,
        clownCount: 0,
        createdAt: new Date(),
      };

      const result = await feedCol.insertOne(doc);
      return res.status(201).json({
        entry: {
          ...doc,
          id: String(result.insertedId),
        },
      });
    }

    if (req.method === 'PATCH') {
      const body = await parseRequestBody(req);
      const { id, reaction } = body;

      if (typeof id !== 'string' || !ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid feed item id.' });
      }
      if (reaction !== 'respect' && reaction !== 'clown') {
        return res.status(400).json({ error: 'Reaction must be respect or clown.' });
      }

      const field = reaction === 'respect' ? 'respectCount' : 'clownCount';
      const updated = await feedCol.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $inc: { [field]: 1 } },
        { returnDocument: 'after' }
      );

      if (!updated) {
        return res.status(404).json({ error: 'Feed item not found.' });
      }

      return res.status(200).json({
        entry: {
          ...updated,
          id: String(updated._id),
          _id: undefined,
        },
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Feed API error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
