import bcrypt from 'bcryptjs';
import { classifyServerError, getDb, parseRequestBody } from '../_db.js';
import { signToken } from '../_auth.js';

function sanitizeProfilePic(pic) {
  if (typeof pic !== 'string') return null;
  const trimmed = pic.trim();
  if (
    trimmed.length > 45000 ||
    !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  ) {
    return null;
  }
  return trimmed;
}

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
    const { fullName, username, email, password, avatar, profilePic, bio, referredBy } = body;
    const cleanName = typeof username === 'string' ? username.trim() : '';
    const cleanFullName =
      typeof fullName === 'string' && fullName.trim() ? fullName.trim().slice(0, 40) : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 100) : '';

    if (cleanName.length < 2 || cleanName.length > 24) {
      return res.status(400).json({ error: 'Username must be 2–24 characters.' });
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid recovery email address.' });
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

    if (cleanEmail) {
      const existingEmail = await users.findOne({ emailLower: cleanEmail });
      if (existingEmail) {
        return res
          .status(409)
          .json({ error: 'This recovery email is already linked to an account. Try logging in!' });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const userDoc = {
      id: userId,
      fullName: cleanFullName,
      username: cleanName,
      usernameLower,
      ...(cleanEmail ? { email: cleanEmail, emailLower: cleanEmail } : {}),
      avatar: typeof avatar === 'string' && avatar.trim() ? avatar.trim().slice(0, 8) : '😎',
      profilePic: sanitizeProfilePic(profilePic),
      bio: typeof bio === 'string' ? bio.trim().slice(0, 120) : '',
      passwordHash,
      totalXp: 0,
      level: 1,
      referralCount: 0,
      referredBy:
        typeof referredBy === 'string' &&
        referredBy.trim() &&
        referredBy.trim().toLowerCase() !== usernameLower
          ? referredBy.trim().slice(0, 24)
          : null,
      createdAt: new Date(),
    };

    await users.insertOne(userDoc);

    // Credit real referrer if valid user exists (never self-referral)
    if (userDoc.referredBy) {
      await users.updateOne(
        { usernameLower: userDoc.referredBy.toLowerCase() },
        {
          $inc: {
            referralCount: 1,
            totalXp: 500,
          },
        }
      );
    }

    const sessionUser = {
      id: userDoc.id,
      fullName: userDoc.fullName || '',
      username: userDoc.username,
      maskedEmail: maskEmail(cleanEmail),
      avatar: userDoc.avatar,
      profilePic: userDoc.profilePic,
      bio: userDoc.bio,
    };
    const token = signToken({
      id: userDoc.id,
      username: userDoc.username,
      avatar: userDoc.avatar,
    });

    return res.status(201).json({ user: sessionUser, token });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Username already taken! Try logging in.' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: classifyServerError(err) });
  }
}
