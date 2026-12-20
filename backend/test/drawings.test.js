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
  assert.match(validateDrawingPayload({ ...validDrawing, $where: 'true' }).errors.join(' '), /Unknown field/);
  assert.deepEqual(validateDrawingPayload(validDrawing).errors, []);
});

test('search terms are escaped before use in regular expressions', () => {
  assert.equal(escapeRegex('A.*(B)'), 'A\\.\\*\\(B\\)');
});

const records = [];
const fakeModel = {
  async create(value) {
    const record = { ...value, _id: String(records.length + 1), updatedAt: new Date() };
    records.push(record);
    return record;
  },
  find(filter) {
    return {
      sort() {
        return this;
      },
      async lean() {
        if (filter.$or) return records.filter(({ title }) => filter.$or.some((clause) => clause.title?.test(title)));
        return records;
      }
    };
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

  const updated = await fetch(`${origin}/api/drawings/${drawing._id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'Approved' })
  });
  assert.equal((await updated.json()).status, 'Approved');

  const deleted = await fetch(`${origin}/api/drawings/${drawing._id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  assert.equal((await fetch(`${origin}/api/drawings/${drawing._id}`)).status, 404);
});
