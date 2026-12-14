const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI or spin up an in-memory MongoDB server
 * in development so the demo works seamlessly without manual DB provisioning.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
  const forceMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (uri && !forceMemory) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      console.log('[DB] Connected to MongoDB:', mongoose.connection.host);
      return { mode: 'external', uri };
    } catch (err) {
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }
      console.warn('[DB] External MongoDB unreachable, falling back to in-memory MongoDB:', err.message);
    }
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log('[DB] Connected to in-memory MongoDB instance for local development/demo');
  return { mode: 'memory', uri: memUri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
