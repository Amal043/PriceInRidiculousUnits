import { classifyServerError, connectToDatabase, parseRequestBody } from './_db.js';

function generatePollId() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export default async function handler(req, res) {
  try {
    const db = await connectToDatabase();
    const pollsCol = db.collection('polls');

    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const pollId = (url.searchParams.get('pollId') || '').trim().toLowerCase();
      if (!/^[a-z0-9]{4,12}$/.test(pollId)) {
        return res.status(400).json({ error: 'Valid pollId (4–12 alphanumeric chars) is required.' });
      }

      const poll = await pollsCol.findOne({ pollId }, { projection: { _id: 0 } });
      if (!poll) {
        return res.status(404).json({ error: 'Poll not found.' });
      }
      return res.status(200).json({ poll });
    }

    if (req.method === 'POST') {
      const body = await parseRequestBody(req);
      const item = typeof body.item === 'string' && body.item.trim()
        ? body.item.trim().slice(0, 60)
        : 'Impulse Purchase';
      const priceInINR = Number(body.priceInINR);
      const currency = body.currency === 'USD' ? 'USD' : 'INR';
      const creator =
        typeof body.creator === 'string' && body.creator.trim()
          ? body.creator.trim().slice(0, 24)
          : 'A Friend';

      if (!Number.isFinite(priceInINR) || priceInINR <= 0 || priceInINR > 100000000) {
        return res.status(400).json({ error: 'Reasonable positive priceInINR is required.' });
      }

      let pollId = generatePollId();
      for (let i = 0; i < 5; i++) {
        const exists = await pollsCol.findOne({ pollId });
        if (!exists) break;
        pollId = generatePollId();
      }

      const doc = {
        pollId,
        item,
        priceInINR: Math.round(priceInINR),
        currency,
        creator,
        buyVotes: 0,
        saveVotes: 0,
        createdAt: new Date(),
      };

      await pollsCol.insertOne(doc);
      return res.status(201).json({ poll: doc });
    }

    if (req.method === 'PATCH') {
      const body = await parseRequestBody(req);
      const pollId = typeof body.pollId === 'string' ? body.pollId.trim().toLowerCase() : '';
      const vote = body.vote;

      if (!/^[a-z0-9]{4,12}$/.test(pollId) || (vote !== 'buy' && vote !== 'save')) {
        return res.status(400).json({ error: 'Valid pollId and vote (buy|save) required.' });
      }

      const field = vote === 'buy' ? 'buyVotes' : 'saveVotes';
      const updated = await pollsCol.findOneAndUpdate(
        { pollId },
        { $inc: { [field]: 1 } },
        { returnDocument: 'after', projection: { _id: 0 } }
      );

      if (!updated) {
        return res.status(404).json({ error: 'Poll not found.' });
      }

      return res.status(200).json({ poll: updated });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Polls API error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
