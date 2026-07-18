import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import * as fileService from '../services/fileService.js';
import * as ragService from '../services/ragService.js';
import { SESSION_STORE, DOC_TEXTS } from '../services/storeService.js';

const router = Router();

const upload = multer({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

router.post('/upload', upload.single('file'), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const file = req.file;
    const sessionId = req.body.session_id;

    if (!file) {
      res.status(400).json({ detail: 'No file uploaded.' });
      return;
    }

    if (!sessionId) {
      res.status(400).json({ detail: 'session_id is required.' });
      return;
    }

    if (!fileService.isSupportedFile(file.originalname)) {
      res.status(400).json({
        detail: `Unsupported file type. Supported formats: ${fileService.SUPPORTED_EXTENSIONS.join(', ')}`,
      });
      return;
    }

    // Extract text from any supported format
    let text = '';
    let pageCount = 1;
    try {
      const parsed = await fileService.extractText(file.buffer, file.originalname);
      text = parsed.text;
      pageCount = parsed.pageCount;
    } catch (err: any) {
      res.status(422).json({ detail: `Failed to extract text: ${err.message}` });
      return;
    }

    if (!text.trim()) {
      res.status(422).json({ detail: 'File appears to have no extractable text.' });
      return;
    }

    const wordCount = fileService.countWords(text);
    const docId = uuidv4();

    // Ingest into vector store
    let chunkCount = 0;
    try {
      chunkCount = await ragService.ingestDocument(sessionId, docId, file.originalname, text);
    } catch (err: any) {
      res.status(500).json({ detail: `Failed to ingest document: ${err.message}` });
      return;
    }

    // Store metadata
    const docMeta = {
      doc_id: docId,
      name: file.originalname,
      page_count: pageCount,
      word_count: wordCount,
      chunk_count: chunkCount,
      size_bytes: file.size,
      status: 'ready',
    };

    if (!SESSION_STORE[sessionId]) SESSION_STORE[sessionId] = [];
    SESSION_STORE[sessionId].push(docMeta);
    DOC_TEXTS[docId] = text;

    res.json(docMeta);
  } catch (error) {
    next(error);
  }
});

export default router;
