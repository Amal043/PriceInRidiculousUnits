import { MongoClient } from 'mongodb';

const DB_NAME = process.env.MONGODB_DB || 'worthit';

let cachedPromise = globalThis._mongoClientPromise;

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Missing MONGODB_URI environment variable.');
  }

  if (!cachedPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    cachedPromise = client.connect();
    globalThis._mongoClientPromise = cachedPromise;
  }

  const client = await cachedPromise;
  return client.db(DB_NAME);
}
