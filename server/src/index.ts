import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// __dirname must be set up first before anything else
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from the env/ folder at project root
dotenv.config({ path: path.join(__dirname, '../../env/.env') });

import uploadRouter from './routes/upload.js';
import chatRouter from './routes/chat.js';
import documentsRouter from './routes/documents.js';
import summaryRouter from './routes/summary.js';
import analyticsRouter from './routes/analytics.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_DIST = path.join(__dirname, '..', 'public');

// CORS — allow all origins since app and API are on the same port
app.use(cors({
  origin: (origin, callback) => callback(null, true),
  credentials: true,
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', uploadRouter);
app.use('/api', chatRouter);
app.use('/api', documentsRouter);
app.use('/api', summaryRouter);
app.use('/api', analyticsRouter);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'SeeMe API v1.0.0' });
});

// Serve React client static files (logo.png, assets, index.html)
app.use(express.static(CLIENT_DIST));

// SPA fallback — all non-API routes return index.html
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(CLIENT_DIST, 'index.html'), (err) => {
    if (err) res.status(404).json({ detail: 'Not found' });
  });
});

// Error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Express error:', err);
  res.status(err.status || 500).json({ detail: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`[SeeMe Server] running on http://localhost:${PORT}`);
});
