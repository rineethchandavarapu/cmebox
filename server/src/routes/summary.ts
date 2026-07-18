import { Router, Request, Response, NextFunction } from 'express';
import * as ragService from '../services/ragService.js';
import { SESSION_STORE, DOC_TEXTS } from '../services/storeService.js';

const router = Router();

async function handleInsights(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { doc_id } = req.params;
    // session_id can be in body (POST) or query (GET)
    const sessionId = req.body.session_id || req.query.session_id;

    if (!sessionId) {
      res.status(400).json({ detail: 'session_id is required.' });
      return;
    }

    const text = DOC_TEXTS[doc_id];
    if (!text) {
      res.status(404).json({
        detail: 'Document not found. It may have been removed from this session.',
      });
      return;
    }

    // Get document name
    let docName = doc_id;
    const sessionDocs = SESSION_STORE[sessionId] || [];
    const foundDoc = sessionDocs.find((d) => d.doc_id === doc_id);
    if (foundDoc) {
      docName = foundDoc.name;
    }

    try {
      const insights = await ragService.generateInsights(sessionId, doc_id, docName, text);
      res.json(insights);
    } catch (err: any) {
      res.status(500).json({ detail: `Insights generation failed: ${err.message}` });
    }
  } catch (error) {
    next(error);
  }
}

// Support POST /api/insights/:doc_id, GET /api/summary/:doc_id, and POST /api/summary/:doc_id
router.post('/insights/:doc_id', handleInsights);
router.post('/summary/:doc_id', handleInsights);
router.get('/summary/:doc_id', handleInsights);

// POST /api/compare
router.post('/compare', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { session_id, doc_id_a, doc_id_b } = req.body;

    if (!session_id || !doc_id_a || !doc_id_b) {
      res.status(400).json({ detail: 'session_id, doc_id_a, and doc_id_b are required.' });
      return;
    }

    const textA = DOC_TEXTS[doc_id_a];
    const textB = DOC_TEXTS[doc_id_b];

    if (!textA || !textB) {
      res.status(404).json({ detail: 'One or both documents not found in this session.' });
      return;
    }

    const sessionDocs = SESSION_STORE[session_id] || [];
    const docA = sessionDocs.find((d) => d.doc_id === doc_id_a);
    const docB = sessionDocs.find((d) => d.doc_id === doc_id_b);

    const nameA = docA ? docA.name : 'Document A';
    const nameB = docB ? docB.name : 'Document B';

    try {
      const result = await ragService.compareDocuments(
        session_id,
        { name: nameA, text: textA },
        { name: nameB, text: textB }
      );
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ detail: `Comparison failed: ${err.message}` });
    }
  } catch (error) {
    next(error);
  }
});

export default router;
