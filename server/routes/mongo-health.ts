import { RequestHandler } from 'express';
import { pingMongo } from '../lib/mongo';

export const handleMongoHealth: RequestHandler = async (_req, res) => {
  try {
    const result = await pingMongo();
    res.json(result);
  } catch (error) {
    res.status(500).json({ ok: false, message: (error as Error).message });
  }
};


