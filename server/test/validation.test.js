import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validDate, validateDrawing } from '../src/middleware/validate.js';

test('validates calendar dates including leap years', () => {
  assert.equal(validDate('2024-02-29'),true);
  assert.equal(validDate('2025-02-29'),false);
  assert.equal(validDate('2026-04-31'),false);
  assert.equal(validDate('2026-1-01'),false);
  assert.equal(validDate(''),true);
});
test('trims fields and normalizes drawing numbers', () => {
  assert.deepEqual(validateDrawing({number:' sd-01 ',title:' Test ',project:' P '}), {number:'SD-01',title:'Test',project:'P'});
});
test('rejects unknown fields and empty partial updates', () => {
  assert.throws(()=>validateDrawing({$set:{priority:'High'}},true),/highlighted/);
  assert.throws(()=>validateDrawing({},true),/at least one/);
  assert.throws(()=>validateDrawing({status:'Random'},true),/highlighted/);
});
test('rejects object and array field values', () => {
  assert.throws(()=>validateDrawing({title:{$ne:''}},true),/highlighted/);
  assert.throws(()=>validateDrawing({notes:['x']},true),/highlighted/);
});
