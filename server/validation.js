import { PRIORITIES, STATUSES } from './model.js';

export function validateIssue(body) {
  const errors = {};
  const value = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { value, errors: { body: 'Send a JSON object.' } };
  }
  for (const [key, max] of [['title', 100], ['description', 1000]]) {
    const input = typeof body[key] === 'string' ? body[key].trim() : '';
    if (input.length < 3 || input.length > max) errors[key] = `Use 3 to ${max} characters.`;
    else value[key] = input;
  }
  for (const [key, options] of [['status', STATUSES], ['priority', PRIORITIES]]) {
    if (!options.includes(body[key])) errors[key] = `Choose ${options.join(', ')}.`;
    else value[key] = body[key];
  }
  return { errors, value };
}

