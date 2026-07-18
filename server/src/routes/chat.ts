import { Router, Request, Response, NextFunction } from 'express';
import * as ragService from '../services/ragService.js';
import { SESSION_STORE } from '../services/storeService.js';

const router = Router();

async function handleQuery(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { session_id, query, doc_ids } = req.body;

    if (!session_id) {
      res.status(400).json({ detail: 'session_id is required.' });
      return;
    }

    if (!query || !query.trim()) {
      res.status(400).json({ detail: 'Query cannot be empty.' });
      return;
    }

    const sessionDocs = SESSION_STORE[session_id];
    if (!sessionDocs || sessionDocs.length === 0) {
      res.status(400).json({
        detail: 'No documents found for this session. Please upload documents first.',
      });
      return;
    }

    try {
      const result = await ragService.semanticQuery(session_id, query, doc_ids);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ detail: `Query failed: ${err.message}` });
    }
  } catch (error) {
    next(error);
  }
}

// Support both endpoints
router.post('/query', handleQuery);
router.post('/chat', handleQuery);

export default router;
