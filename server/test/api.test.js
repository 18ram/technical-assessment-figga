import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import Drawing from '../src/models/Drawing.js';

let mongo;
const app = createApp();
const valid = { number:'sd-001', title:'Beam drawing', project:'Project A', priority:'High', dueDate:'2028-02-29' };
before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { args: ['--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
  await mongoose.connect(mongo.getUri());
  await Drawing.init();
});
beforeEach(async()=>Drawing.deleteMany({}));
after(async()=>{await mongoose.disconnect();if(mongo)await mongo.stop();});

test('health shows real database connection',async()=>{
  const res=await request(app).get('/api/health').expect(200);
  assert.equal(res.body.database,'connected');
});
test('complete create, list, read, update, delete workflow',async()=>{
  const created=await request(app).post('/api/drawings').send(valid).expect(201);
  const id=created.body._id;
  assert.equal(created.body.number,'SD-001');
  assert.equal(created.body.status,'To do');
  assert.equal(await Drawing.countDocuments(),1);
  const list=await request(app).get('/api/drawings').expect(200);
  assert.equal(list.body.length,1);
  const get=await request(app).get('/api/drawings/'+id).expect(200);
  assert.equal(get.body.title,valid.title);
  const update=await request(app).patch('/api/drawings/'+id).send({status:'Issued',assignee:'Balaji'}).expect(200);
  assert.equal(update.body.status,'Issued');
  assert.equal((await Drawing.findById(id)).assignee,'Balaji');
  await request(app).delete('/api/drawings/'+id).expect(204);
  await request(app).get('/api/drawings/'+id).expect(404);
  assert.equal(await Drawing.countDocuments(),0);
});
test('rejects missing fields, invalid date, enum and overlong title',async()=>{
  const res=await request(app).post('/api/drawings').send({number:'X',title:'   ',dueDate:'2026-02-30',status:'Unknown'}).expect(400);
  assert.ok(res.body.fields.title&&res.body.fields.project&&res.body.fields.dueDate&&res.body.fields.status);
  await request(app).post('/api/drawings').send({...valid,title:'a'.repeat(101)}).expect(400);
  assert.equal(await Drawing.countDocuments(),0);
});
test('duplicate number is case-insensitive after normalization',async()=>{
  await request(app).post('/api/drawings').send(valid).expect(201);
  const duplicate=await request(app).post('/api/drawings').send({...valid,number:' SD-001 '}).expect(409);
  assert.ok(duplicate.body.fields.number);
  assert.equal(await Drawing.countDocuments(),1);
});
test('unknown fields, malicious operators and malformed IDs rejected',async()=>{
  const result=await request(app).post('/api/drawings').send({...valid,$set:{status:'Issued'}}).expect(400);
  assert.ok(result.body.fields.$set);
  await request(app).patch('/api/drawings/not-an-id').send({priority:'Low'}).expect(400);
  const missing=new mongoose.Types.ObjectId();
  await request(app).patch('/api/drawings/'+missing).send({priority:'Low'}).expect(404);
  await request(app).delete('/api/drawings/'+missing).expect(404);
});
test('invalid patch leaves original drawing unchanged',async()=>{
  const res=await request(app).post('/api/drawings').send(valid).expect(201);
  await request(app).patch('/api/drawings/'+res.body._id).send({title:''}).expect(400);
  assert.equal((await Drawing.findById(res.body._id)).title,valid.title);
});
test('malformed JSON and unknown endpoint return controlled errors',async()=>{
  await request(app).post('/api/drawings').set('Content-Type','application/json').send('{').expect(400);
  await request(app).get('/api/no-such-endpoint').expect(404);
});
