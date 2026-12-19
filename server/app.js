import express from 'express';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { issues } from './issues.js';

export const app = express();
app.disable('x-powered-by');
app.use('/api', express.json({ limit: '16kb' }));
app.get('/api/health', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'unavailable' });
});
app.use('/api/issues', issues);
app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));
app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
  console.error('Request failed:', err.name);
  res.status(500).json({ error: 'Could not complete the request. Try again.' });
});

