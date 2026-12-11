import jwt from 'jsonwebtoken';

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('Missing JWT_SECRET environment variable.');
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, avatar: user.avatar },
    getSecret(),
    { expiresIn: '30d' }
  );
}

export function verifyAuthHeader(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    return jwt.verify(token, getSecret());
  } catch {
    return null;
  }
}
