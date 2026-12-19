import { Router } from 'express';
import mongoose from 'mongoose';
import { Issue } from './model.js';
import { validateIssue } from './validation.js';

export const issues = Router();

issues.param('id', (_req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid issue ID.' });
  next();
});
issues.get('/', async (_req, res) => {
  const records = await Issue.find().sort({ createdAt: -1, _id: -1 });
  res.json(records);
});
function readBody(req, res, next) {
  const { value, errors } = validateIssue(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Check the form fields.', fields: errors });
  res.locals.issue = value;
  next();
}
issues.post('/', readBody, async (_req, res) => {
  res.status(201).json(await Issue.create(res.locals.issue));
});
issues.put('/:id', readBody, async (req, res) => {
  const record = await Issue.findByIdAndUpdate(req.params.id, res.locals.issue, { new: true, runValidators: true });
  if (!record) return res.status(404).json({ error: 'Issue not found.' });
  res.json(record);
});
issues.delete('/:id', async (req, res) => {
  const record = await Issue.findByIdAndDelete(req.params.id);
  if (!record) return res.status(404).json({ error: 'Issue not found.' });
  res.sendStatus(204);
});

