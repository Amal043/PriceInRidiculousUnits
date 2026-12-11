import bcrypt from 'bcryptjs';
import { classifyServerError, getDb, parseRequestBody } from '../_db.js';
import { signToken } from '../_auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = await parseRequestBody(req);
    const { username, password, avatar } = body;
    const cleanName = typeof username === 'string' ? username.trim() : '';

    if (cleanName.length < 2 || cleanName.length > 24) {
      return res.status(400).json({ error: 'Username must be 2–24 characters.' });
    }
    if (typeof password !== 'string' || password.length < 4 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be 4–128 characters.' });
    }

    const db = await getDb();
    const users = db.collection('users');
    const usernameLower = cleanName.toLowerCase();

    const existing = await users.findOne({ usernameLower });
    if (existing) {
      return res.status(409).json({ error: 'Username already taken! Try logging in.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const userDoc = {
      id: userId,
      username: cleanName,
      usernameLower,
      avatar: typeof avatar === 'string' && avatar.trim() ? avatar.trim().slice(0, 8) : '😎',
      passwordHash,
      createdAt: new Date(),
    };

    await users.insertOne(userDoc);

    const sessionUser = {
      id: userDoc.id,
      username: userDoc.username,
      avatar: userDoc.avatar,
    };
    const token = signToken(sessionUser);

    return res.status(201).json({ user: sessionUser, token });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Username already taken! Try logging in.' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
