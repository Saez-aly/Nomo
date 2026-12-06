// [NOMO-DECISION] MongoDB Atlas is the permanent cloud database (spec 03.1).
// IndexedDB is the local offline cache — handled in Phase 11.
import mongoose from 'mongoose';
import { config } from '../config/index.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected) return;

  if (!config.mongoUri) {
    throw new Error(
      'MONGODB_URI is missing from .env. ' +
      'Copy .env.example to .env and fill in your Atlas connection string.'
    );
  }

  await mongoose.connect(config.mongoUri, {
    // [NOMO-CONFIG] Tune these timeouts if you are on a slow connection.
    serverSelectionTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
  });

  isConnected = true;
  console.log('✓ MongoDB connected.');
}

/** Returns the human-readable Mongoose connection state. */
export function getConnectionState() {
  const labels = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return labels[mongoose.connection.readyState] ?? 'unknown';
}
