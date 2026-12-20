import 'dotenv/config';
import mongoose from 'mongoose';
import Drawing from './models/Drawing.js';
import { samples } from './sample.js';
try {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env first.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await Drawing.init();
  // Upsert by drawing number without overwriting existing user records.
  const result = await Drawing.bulkWrite(samples.map(sample => ({
    updateOne: { filter: { number: sample.number }, update: { $setOnInsert: { ...sample, createdAt: new Date(), updatedAt: new Date() } }, upsert: true, timestamps: false }
  })));
  console.log('Sample drawings inserted:', result.upsertedCount);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
