import { RequestHandler } from 'express';
import { getDb } from '../lib/mongo';

const COLLECTION = 'orders';

export const createOrder: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const payload = req.body;
    const now = new Date();
    const doc = {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    const result = await db.collection(COLLECTION).insertOne(doc);
    return res.json({ id: String(result.insertedId) });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
};

export const getOrdersMine: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const userId = String(req.query.userId || '');
    if (!userId) return res.status(400).json({ error: 'userId is required' });
    const items = await db
      .collection(COLLECTION)
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();
    return res.json(items.map(mapMongoDoc));
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
};

export const getOrdersAll: RequestHandler = async (_req, res) => {
  try {
    const db = await getDb();
    const items = await db
      .collection(COLLECTION)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return res.json(items.map(mapMongoDoc));
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
};

export const updateOrderStatus: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const { id } = req.params as { id: string };
    const { status, trackingNumber } = req.body as { status: string; trackingNumber?: string };
    if (!id || !status) return res.status(400).json({ error: 'id and status are required' });
    const { ObjectId } = await import('mongodb');
    const _id = new ObjectId(id);
    const update: any = { status, updatedAt: new Date() };
    if (trackingNumber !== undefined) update.trackingNumber = trackingNumber;
    const result = await db.collection(COLLECTION).updateOne({ _id }, { $set: update });
    if (result.matchedCount === 0) return res.status(404).json({ error: 'Order not found' });
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
};

export const deleteOrder: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const { id } = req.params as { id: string };
    if (!id) return res.status(400).json({ error: 'id is required' });
    const { ObjectId } = await import('mongodb');
    const _id = new ObjectId(id);
    const result = await db.collection(COLLECTION).deleteOne({ _id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Order not found' });
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
};

function mapMongoDoc(doc: any) {
  const { _id, ...rest } = doc;
  return { id: String(_id), ...rest };
}


