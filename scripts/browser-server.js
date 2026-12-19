import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { app } from '../server/app.js';

const db = await MongoMemoryServer.create({ instance: { args: ['--nounixsocket', '--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
await mongoose.connect(db.getUri(), { dbName: 'triage_e2e' });
const server = app.listen(3301, '127.0.0.1', () => console.log('Triage Desk demo: http://localhost:3301'));
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await db.stop();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

