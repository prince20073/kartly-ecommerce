const mongoose = require('mongoose');

async function connectDB() {
  let uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce_platform';
  if (process.env.USE_MEMORY_DB === 'true') {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server-core');
      console.log('Starting in-memory MongoDB (first run downloads a MongoDB binary, please wait)...');
      const mem = await MongoMemoryServer.create();
      uri = mem.getUri('ecommerce_platform');
      global.__memServer = mem;
    } catch (e) {
      throw new Error('Could not start in-memory MongoDB: ' + e.message);
    }
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
