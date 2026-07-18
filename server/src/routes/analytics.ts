import { Router, Request, Response, NextFunction } from 'express';
import * as ragService from '../services/ragService.js';
import { SESSION_STORE } from '../services/storeService.js';

const router = Router();

// GET /api/analytics?session_id=XYZ
router.get('/analytics', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sessionId = req.query.session_id as string;
    if (!sessionId) {
      res.status(400).json({ detail: 'session_id query parameter is required.' });
      return;
    }

    const docs = SESSION_STORE[sessionId] || [];
    const totalPages = docs.reduce((sum, d) => sum + (d.page_count || 0), 0);
    const totalWords = docs.reduce((sum, d) => sum + (d.word_count || 0), 0);

    let extra = { keywords: {}, topic_distribution: {} };
    try {
      extra = await ragService.getSessionAnalytics(sessionId);
    } catch (err) {
      console.warn(`Failed to generate session analytics: ${err}`);
    }

    res.json({
      document_count: docs.length,
      total_pages: totalPages,
      total_words: totalWords,
      documents: docs,
      ...extra,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
