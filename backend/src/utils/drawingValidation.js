import { DRAWING_PRIORITIES, DRAWING_STATUSES, DRAWING_TYPES } from '../models/Drawing.js';

const fields = {
  drawingNumber: { label: 'Drawing number', max: 64 },
  title: { label: 'Title', max: 150 },
  project: { label: 'Project', max: 100 },
  type: { label: 'Type', values: DRAWING_TYPES },
  revision: { label: 'Revision', max: 16 },
  assignee: { label: 'Assignee', max: 100 },
  priority: { label: 'Priority', values: DRAWING_PRIORITIES },
  status: { label: 'Status', values: DRAWING_STATUSES },
  dueDate: { label: 'Due date', date: true },
  notes: { label: 'Notes', max: 2000, optional: true }
};

export function validateDrawingPayload(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { errors: ['Request body must be an object'], value: {} };
  }

  const errors = [];
  const value = {};

  for (const key of Object.keys(payload)) {
    if (!Object.hasOwn(fields, key)) errors.push(`Unknown field: ${key}`);
  }

  for (const [key, rules] of Object.entries(fields)) {
    if (!Object.hasOwn(payload, key)) {
      if (!partial && !rules.optional) errors.push(`${rules.label} is required`);
      continue;
    }

    const raw = payload[key];
    if (typeof raw !== 'string' || (raw.trim() === '' && !rules.optional)) {
      errors.push(`${rules.label} must be a non-empty string`);
      continue;
    }

    const normalized = raw.trim();
    if (rules.max && normalized.length > rules.max) {
      errors.push(`${rules.label} must be ${rules.max} characters or fewer`);
    } else if (rules.values && !rules.values.includes(normalized)) {
      errors.push(`${rules.label} must be one of: ${rules.values.join(', ')}`);
    } else if (rules.date) {
      const date = new Date(`${normalized}T00:00:00.000Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== normalized) {
        errors.push(`${rules.label} must be a valid date in YYYY-MM-DD format`);
      } else {
        value[key] = date;
      }
    } else {
      value[key] = normalized;
    }
  }

  return { errors, value };
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
