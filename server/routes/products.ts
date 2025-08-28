import { RequestHandler } from 'express';
import { getDb } from '../lib/mongo';

const COLLECTION = 'products';

export const createProduct: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const now = new Date();
    const doc = { ...req.body, createdAt: now, updatedAt: now };
    const result = await db.collection(COLLECTION).insertOne(doc);
    res.json({ id: String(result.insertedId) });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getAllProducts: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const category = String(req.query.category || '');
    const query: any = {};
    if (category) query.category = category;
    const items = await db.collection(COLLECTION).find(query).sort({ createdAt: -1 }).toArray();
    res.json(items.map(mapMongoDoc));
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const updateProduct: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const { id } = req.params as { id: string };
    const { ObjectId } = await import('mongodb');
    const _id = new ObjectId(id);
    const update = { ...req.body, updatedAt: new Date() };
    const result = await db.collection(COLLECTION).updateOne({ _id }, { $set: update });
    if (result.matchedCount === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getProductById: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const { id } = req.params as { id: string };
    const { ObjectId } = await import('mongodb');
    const _id = new ObjectId(id);
    const product = await db.collection(COLLECTION).findOne({ _id });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(mapMongoDoc(product));
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const deleteProduct: RequestHandler = async (req, res) => {
  try {
    const db = await getDb();
    const { id } = req.params as { id: string };
    const { ObjectId } = await import('mongodb');
    const _id = new ObjectId(id);
    const result = await db.collection(COLLECTION).deleteOne({ _id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

function mapMongoDoc(doc: any) {
  const { _id, ...rest } = doc;
  return { id: String(_id), ...rest };
}


