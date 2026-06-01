import { MongoClient, type Db } from "mongodb";

const DEFAULT_DB_NAME = "dairy_flat_air";

declare global {
  var dairyFlatMongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured. Add it in .env.local or Vercel environment variables.");
  }
  return uri;
}

export function getMongoClient(): Promise<MongoClient> {
  if (!globalThis.dairyFlatMongoClientPromise) {
    const client = new MongoClient(getMongoUri());
    globalThis.dairyFlatMongoClientPromise = client.connect();
  }
  return globalThis.dairyFlatMongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || DEFAULT_DB_NAME);
}
