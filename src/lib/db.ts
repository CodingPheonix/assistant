import { MongoClient, type Db } from 'mongodb';

declare global {
  var __mongoClient: MongoClient | undefined;
}

export function getMongoDb(): Db {
  const mongoUrl = process.env.MONGO_URL?.trim();
  if (!mongoUrl) {
    throw new Error('MONGO_URL environment variable is required');
  }
  if (!globalThis.__mongoClient) {
    globalThis.__mongoClient = new MongoClient(mongoUrl);
  }
  return globalThis.__mongoClient.db('voice_assistant');
}
