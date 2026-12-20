import mongoose from 'mongoose';
import app from './app.js';

const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.');
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  app.listen(port, () => console.log(`DrawingDesk API listening on http://localhost:${port}`));
} catch (error) {
  console.error('Unable to connect to MongoDB:', error.message);
  process.exit(1);
}
