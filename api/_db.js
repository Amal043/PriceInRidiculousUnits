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

function stripUnsafeKeys(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    clean[k] = v;
  }
  return clean;
}

export async function parseRequestBody(req) {
  if (req.body && typeof req.body === 'object') return stripUnsafeKeys(req.body);
  if (typeof req.body === 'string') {
    if (req.body.length > 16384) return {};
    try {
      return stripUnsafeKeys(JSON.parse(req.body));
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    let size = 0;
    let aborted = false;
    req.on('data', (chunk) => {
      if (aborted) return;
      size += chunk.length;
      if (size > 16384) {
        aborted = true;
        resolve({});
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      if (aborted) return;
      try {
        resolve(raw ? stripUnsafeKeys(JSON.parse(raw)) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}
