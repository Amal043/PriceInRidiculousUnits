import { MongoClient } from 'mongodb';

const DB_NAME = process.env.MONGODB_DB || 'worthit';

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MISSING_ENV:MONGODB_URI');
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 6000,
    });
    globalThis._mongoClientPromise = client.connect().catch((err) => {
      globalThis._mongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalThis._mongoClientPromise;
  return client.db(DB_NAME);
}

export async function connectToDatabase() {
  return getDb();
}

export function classifyServerError(err) {
  const msg = String(err?.message || '');
  if (msg.includes('MISSING_ENV:MONGODB_URI')) {
    return 'Server config error: MONGODB_URI is not set in Vercel Environment Variables.';
  }
  if (msg.includes('MISSING_ENV:JWT_SECRET') || msg.includes('Missing JWT_SECRET')) {
    return 'Server config error: JWT_SECRET is not set in Vercel Environment Variables.';
  }
  if (
    err?.code === 8000 ||
    msg.toLowerCase().includes('bad auth') ||
    msg.toLowerCase().includes('authentication failed')
  ) {
    return 'MongoDB authentication failed. Check your database username/password in MONGODB_URI.';
  }
  if (
    err?.name === 'MongoServerSelectionError' ||
    msg.toLowerCase().includes('timed out') ||
    msg.toLowerCase().includes('econnrefused')
  ) {
    return 'Cannot reach MongoDB Atlas. Ensure Network Access allows 0.0.0.0/0.';
  }
  return 'Server error. Please check Vercel function logs.';
}

export async function parseRequestBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}
