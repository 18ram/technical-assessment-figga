import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import Drawing from './models/Drawing.js';

const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.');
  process.exit(1);
}
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Drawing.init(); // Ensure the unique drawing-number index exists before serving requests.
  const server = createApp().listen(port, () => console.log(`DrawingDesk is running on http://localhost:${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => { await mongoose.disconnect(); process.exit(0); }));
  }
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
