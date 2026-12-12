import bcrypt from 'bcryptjs';
import { classifyServerError, getDb, parseRequestBody } from '../_db.js';
import { signToken } from '../_auth.js';

function maskEmail(email) {
  if (!email || typeof email !== 'string') return null;
  const [local, domain] = email.split('@');
  if (!local || !domain) return null;
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = await parseRequestBody(req);
    const { username, password } = body;
    const cleanIdentifier = typeof username === 'string' ? username.trim().toLowerCase() : '';

    if (!cleanIdentifier || typeof password !== 'string') {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    const db = await getDb();
    const users = db.collection('users');
    const query = cleanIdentifier.includes('@')
      ? { $or: [{ emailLower: cleanIdentifier }, { usernameLower: cleanIdentifier }] }
      : { usernameLower: cleanIdentifier };
    const found = await users.findOne(query);

    if (!found) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, found.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const sessionUser = {
      id: found.id,
      fullName: found.fullName || '',
      username: found.username,
      maskedEmail: maskEmail(found.email),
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
