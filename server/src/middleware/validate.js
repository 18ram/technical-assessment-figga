import { STATUSES, PRIORITIES, TYPES } from '../models/Drawing.js';
import { HttpError } from './errors.js';

const rules = {
  number: { required: true, max: 30 },
  title: { required: true, max: 100 },
  project: { required: true, max: 80 },
  type: { values: TYPES },
  status: { values: STATUSES },
  priority: { values: PRIORITIES },
  assignee: { max: 60 },
  notes: { max: 500 },
  dueDate: { max: 10 }
};

export function validDate(value) {
  if (value === '') return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(+date) && date.toISOString().slice(0, 10) === value;
}

export function validateDrawing(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Expected a JSON object.');
  }
  const result = {}, fields = {};
  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(rules, key)) fields[key] = 'Unknown field.';
  }
  for (const [key, rule] of Object.entries(rules)) {
    if (!Object.hasOwn(body, key)) {
      if (!partial && rule.required) fields[key] = 'This field is required.';
      continue;
    }
    if (typeof body[key] !== 'string') {
      fields[key] = 'Must be text.';
      continue;
    }
    const value = body[key].trim();
    if (rule.required && !value) fields[key] = 'This field is required.';
    else if (rule.max && value.length > rule.max) fields[key] = `Use at most ${rule.max} characters.`;
    else if (rule.values && !rule.values.includes(value)) fields[key] = 'Select a valid option.';
    else if (key === 'number' && !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(value)) fields[key] = 'Use letters, numbers, dots, slashes, hyphens or underscores.';
    else if (key === 'dueDate' && !validDate(value)) fields[key] = 'Use a valid date (YYYY-MM-DD).';
    else result[key] = key === 'number' ? value.toUpperCase() : value;
  }
  if (Object.keys(fields).length) throw new HttpError(400, 'Please check the highlighted fields.', fields);
  if (partial && !Object.keys(result).length) throw new HttpError(400, 'Provide at least one field to update.');
  return result;
}
