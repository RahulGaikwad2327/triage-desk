import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../server/app.js';
import { validateIssue } from '../server/validation.js';

let db, server, base;
const issue = { title: 'Search shows duplicates', description: 'Expected one row per result.', priority: 'High', status: 'Open' };

before(async () => {
  db = await MongoMemoryServer.create({ instance: { args: ['--nounixsocket', '--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
  await mongoose.connect(db.getUri(), { dbName: 'triage_api_tests' });
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  await mongoose.disconnect();
  await db?.stop();
});
async function send(path, method = 'GET', body) {
  const res = await fetch(base + path, {
    method,
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  return [res.status, res.status === 204 ? null : await res.json()];
}

test('validation gives field feedback and only accepts allowed fields', () => {
  const valid = validateIssue({ ...issue, title: '  Search shows duplicates ', unexpected: true });
  assert.deepEqual(valid.value, issue);
  assert.deepEqual(valid.errors, {});
  assert.equal(Object.keys(validateIssue({ title: '  ', description: 'a', status: 'Done', priority: 'P0' }).errors).length, 4);
});

test('health reports the connected database and list starts empty', async () => {
  assert.deepEqual(await send('/api/health'), [200, { status: 'ready' }]);
  assert.deepEqual(await send('/api/issues'), [200, []]);
});

test('create, verify persistence after reconnect, resolve, then delete', async () => {
  const [created, item] = await send('/api/issues', 'POST', { ...issue, title: '  Search shows duplicates  ', unexpected: true });
  assert.equal(created, 201);
  assert.equal(item.title, issue.title);
  assert.equal(item.unexpected, undefined);
  assert.match(item.id, /^[a-f0-9]{24}$/);
  await mongoose.disconnect();
  await mongoose.connect(db.getUri(), { dbName: 'triage_api_tests' });
  const [listed, rows] = await send('/api/issues');
  assert.equal(listed, 200);
  assert.equal(rows[0].id, item.id);
  const path = '/api/issues/' + item.id;
  const [updated, resolved] = await send(path, 'PUT', { ...issue, status: 'Resolved' });
  assert.equal(updated, 200);
  assert.equal(resolved.status, 'Resolved');
  assert.equal((await send('/api/issues'))[1][0].status, 'Resolved');
  assert.deepEqual(await send(path, 'DELETE'), [204, null]);
  assert.deepEqual(await send('/api/issues'), [200, []]);
});

test('validation rejects invalid body without inserting data', async () => {
  const [status, content] = await send('/api/issues', 'POST', { ...issue, priority: 'Urgent' });
  assert.equal(status, 400);
  assert.match(content.fields.priority, /Choose/);
  assert.deepEqual(await send('/api/issues'), [200, []]);
});
test('malformed JSON and oversized body return safe JSON errors', async () => {
  const response = await fetch(base + '/api/issues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid JSON.' });
  assert.equal((await send('/api/issues', 'POST', { ...issue, description: 'x'.repeat(17000) }))[0], 413);
});
test('invalid and missing IDs and unknown API route are distinct', async () => {
  assert.equal((await send('/api/issues/not-an-id', 'DELETE'))[0], 400);
  assert.equal((await send('/api/issues/aaaaaaaaaaaaaaaaaaaaaaaa', 'PUT', issue))[0], 404);
  assert.equal((await send('/api/issues/aaaaaaaaaaaaaaaaaaaaaaaa', 'DELETE'))[0], 404);
  assert.deepEqual(await send('/api/missing'), [404, { error: 'API route not found.' }]);
});

