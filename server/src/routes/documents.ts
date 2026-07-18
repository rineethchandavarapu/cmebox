import { Router, Request, Response, NextFunction } from 'express';
import * as ragService from '../services/ragService.js';
import { SESSION_STORE, DOC_TEXTS } from '../services/storeService.js';

const router = Router();

// GET /api/documents?session_id=XYZ
router.get('/documents', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sessionId = req.query.session_id as string;
    if (!sessionId) {
      res.status(400).json({ detail: 'session_id is required.' });
      return;
    }
    const docs = SESSION_STORE[sessionId] || [];
    res.json({ documents: docs });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/documents/:doc_id?session_id=XYZ
router.delete('/documents/:doc_id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { doc_id } = req.params;
    const sessionId = req.query.session_id as string;

    if (!sessionId) {
      res.status(400).json({ detail: 'session_id query parameter is required.' });
      return;
    }

    try {
      await ragService.deleteDocument(sessionId, doc_id);
    } catch (err) {
      // If collection or document deletion fails, keep going
      console.warn(`Chroma deletion skipped/failed: ${err}`);
    }

    if (SESSION_STORE[sessionId]) {
      SESSION_STORE[sessionId] = SESSION_STORE[sessionId].filter((d) => d.doc_id !== doc_id);
    }
    delete DOC_TEXTS[doc_id];

    res.json({ success: true, doc_id });
  } catch (error) {
    next(error);
  }
});

export default router;
