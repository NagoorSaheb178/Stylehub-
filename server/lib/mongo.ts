import { MongoClient, Db } from 'mongodb';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

// Fallbacks (used only if env vars are missing)
// NOTE: Password contains special characters and must be URL-encoded
const MONGODB_URI_FALLBACK = 'mongodb+srv://StyleHub:Nagoor271%40%23@cluster0.eobalk3.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const MONGODB_DB_FALLBACK = 'stylehub';

export async function getMongoClient(): Promise<MongoClient> {
  if (cachedClient) return cachedClient;

  const uri = process.env.MONGODB_URI || MONGODB_URI_FALLBACK;
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }

  const client = new MongoClient(uri, {
    monitorCommands: false,
  });
  await client.connect();
  cachedClient = client;
  return client;
}

export async function getDb(dbName?: string): Promise<Db> {
  if (cachedDb) return cachedDb;
  const client = await getMongoClient();
  const name = dbName || process.env.MONGODB_DB || MONGODB_DB_FALLBACK;
  if (!name) {
    throw new Error('MONGODB_DB is not set');
  }
  cachedDb = client.db(name);
  return cachedDb;
}

export async function pingMongo(): Promise<{ ok: boolean; message: string }>
{
  const db = await getDb();
  await db.command({ ping: 1 });
  return { ok: true, message: 'Pinged your deployment. You successfully connected to MongoDB!' };
}


