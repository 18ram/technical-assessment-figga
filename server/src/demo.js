// Temporary, isolated MongoDB for local demonstration. Data is deleted on exit.
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import Drawing from './models/Drawing.js';
import { samples } from './sample.js';
import { createApp } from './app.js';
let mongo;
try {
  mongo = await MongoMemoryServer.create({ instance: { args: ['--setParameter', 'diagnosticDataCollectionEnabled=false'] } });
  await mongoose.connect(mongo.getUri());
  await Drawing.init();
  await Drawing.insertMany(samples);
  const server = createApp().listen(5000, '127.0.0.1', () => console.log('Temporary demo: http://localhost:5000 (data resets after exit)'));
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => {
      await mongoose.disconnect();
      await mongo.stop();
      process.exit(0);
    }));
  }
} catch (error) {
  console.error('Demo failed:', error.message);
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
  process.exitCode = 1;
}
