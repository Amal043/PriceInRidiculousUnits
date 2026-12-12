import bcrypt from 'bcryptjs';
import { classifyServerError, getDb, parseRequestBody } from '../_db.js';
import { signToken } from '../_auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = await parseRequestBody(req);
    const { username, password } = body;
    const cleanName = typeof username === 'string' ? username.trim() : '';

    if (!cleanName || typeof password !== 'string') {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const db = await getDb();
    const users = db.collection('users');
    const found = await users.findOne({ usernameLower: cleanName.toLowerCase() });

    if (!found) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const valid = await bcrypt.compare(password, found.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const sessionUser = {
      id: found.id,
      username: found.username,
      avatar: found.avatar,
      profilePic: found.profilePic || null,
      bio: found.bio || '',
    };
    const token = signToken({
      id: found.id,
      username: found.username,
      avatar: found.avatar,
    });

    return res.status(200).json({ user: sessionUser, token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
