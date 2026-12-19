import mongoose from 'mongoose';
import { app } from './app.js';

const uri = process.env.MONGODB_URI;
const port = Number(process.env.PORT || 3001);
try {
  if (!uri) throw new Error('Missing MONGODB_URI');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  app.listen(port, '127.0.0.1', () => console.log(`Triage Desk: http://localhost:${port}`));
} catch (err) {
  console.error(!uri ? 'Set MONGODB_URI in .env.' : `Could not start with MongoDB: ${err.name}`);
  process.exitCode = 1;
}

