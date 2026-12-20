import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { escapeRegex, validateDrawingPayload } from '../src/utils/drawingValidation.js';

const validDrawing = {
  drawingNumber: 'ARC-101',
  title: 'Ground floor plan',
  project: 'Harbor Point',
  type: 'Architectural',
  revision: 'A',
  assignee: 'Maya Chen',
  priority: 'High',
  status: 'In Progress',
  dueDate: '2027-01-18',
  notes: ''
};

test('drawing validation requires fields and rejects enum values and unknown keys', () => {
  assert.match(validateDrawingPayload({}).errors.join(' '), /Drawing number is required/);
  assert.match(validateDrawingPayload({ ...validDrawing, status: 'Started' }).errors.join(' '), /Status must be one of/);
  assert.match(validateDrawingPayload({ ...validDrawing, dueDate: '2027-02-31' }).errors.join(' '), /valid date/);
  assert.match(validateDrawingPayload({ ...validDrawing, $where: 'true' }).errors.join(' '), /Unknown field/);
  assert.deepEqual(validateDrawingPayload(validDrawing).errors, []);
});

test('search terms are escaped before use in regular expressions', () => {
  assert.equal(escapeRegex('A.*(B)'), 'A\\.\\*\\(B\\)');
});

const records = [];
function matches(record, filter) {
  return Object.entries(filter).every(([key, condition]) => {
    if (key === '$or') return condition.some((clause) => Object.entries(clause).some(([field, expression]) => expression.test(record[field])));
    if (condition && typeof condition === 'object' && '$lt' in condition) return new Date(record[key]) < condition.$lt;
    if (condition && typeof condition === 'object' && ('$ne' in condition || '$eq' in condition)) {
      return (!('$ne' in condition) || record[key] !== condition.$ne) && (!('$eq' in condition) || record[key] === condition.$eq);
    }
    return record[key] === condition;
  });
}

const fakeModel = {
  async create(value) {
    const record = { ...value, _id: String(records.length + 1), updatedAt: new Date() };
    records.push(record);
    return record;
  },
  find(filter) {
    const result = records.filter((record) => matches(record, filter));
    return {
      sort() {
        return this;
      },
      async lean() { return result; }
    };
  },
  async countDocuments(filter) {
    return records.filter((record) => matches(record, filter)).length;
  },
  async distinct(field, filter) {
    return [...new Set(records.filter((record) => matches(record, filter)).map((record) => record[field]))];
  },
  findById(id) {
    return { lean: async () => records.find((record) => record._id === id) ?? null };
  },
  async findByIdAndUpdate(id, value) {
    const record = records.find((item) => item._id === id);
    if (record) Object.assign(record, value);
    return record ?? null;
  },
  async findByIdAndDelete(id) {
    const index = records.findIndex((record) => record._id === id);
    return index < 0 ? null : records.splice(index, 1)[0];
  }
};

const server = createServer(createApp({ drawingModel: fakeModel }));
let origin;
before(async () => {
  records.length = 0;
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve) => server.close(resolve)));

test('REST endpoints validate and support drawing create, read, update, and delete', async () => {
  const malformed = await fetch(`${origin}/api/drawings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{'
  });
  assert.equal(malformed.status, 400);

  const invalid = await fetch(`${origin}/api/drawings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...validDrawing, status: 'Started' })
  });
  assert.equal(invalid.status, 400);

  const created = await fetch(`${origin}/api/drawings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(validDrawing)
  });
  assert.equal(created.status, 201);
  const drawing = await created.json();
  assert.equal(drawing.drawingNumber, 'ARC-101');

  const loaded = await fetch(`${origin}/api/drawings/${drawing._id}`);
  assert.equal((await loaded.json()).title, 'Ground floor plan');

  const search = await fetch(`${origin}/api/drawings?search=ground`);
  assert.equal((await search.json()).length, 1);
  assert.equal((await fetch(`${origin}/api/drawings?project%5B%24ne%5D=Harbor`)).status, 400);

  const overdue = await fetch(`${origin}/api/drawings/${drawing._id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ dueDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10) })
  });
  assert.equal(overdue.status, 200);
  assert.equal((await (await fetch(`${origin}/api/drawings?overdue=true`)).json()).length, 1);
  assert.equal((await (await fetch(`${origin}/api/drawings?overdue=true&status=In%20Review`)).json()).length, 0);
  assert.equal((await (await fetch(`${origin}/api/drawings/stats`)).json()).overdue, 1);
  assert.equal((await (await fetch(`${origin}/api/drawings/stats`)).json()).projects, 1);

  const updated = await fetch(`${origin}/api/drawings/${drawing._id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'Approved' })
  });
  assert.equal((await updated.json()).status, 'Approved');
  assert.equal((await (await fetch(`${origin}/api/drawings?overdue=true`)).json()).length, 0);

  const deleted = await fetch(`${origin}/api/drawings/${drawing._id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  assert.equal((await fetch(`${origin}/api/drawings/${drawing._id}`)).status, 404);
});

test('drawing API rate-limits repeated requests', async () => {
  const limitedServer = createServer(createApp({ drawingModel: fakeModel }));
  await new Promise((resolve) => limitedServer.listen(0, '127.0.0.1', resolve));
  const limitedOrigin = `http://127.0.0.1:${limitedServer.address().port}`;

  try {
    let response;
    for (let request = 0; request < 101; request += 1) {
      response = await fetch(`${limitedOrigin}/api/drawings`);
    }
    assert.equal(response.status, 429);
    assert.deepEqual(await response.json(), { error: 'Too many requests, try again later.' });
  } finally {
    await new Promise((resolve) => limitedServer.close(resolve));
  }
});
