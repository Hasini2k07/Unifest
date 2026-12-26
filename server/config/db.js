const mongoose = require('mongoose');

const connectDB = async () => {
  const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college_event_db';
  const isLocalUri =
    connStr.startsWith('mongodb://127.0.0.1') ||
    connStr.startsWith('mongodb://localhost');
  const isProduction = process.env.NODE_ENV === 'production' || !isLocalUri;

  try {
    console.log('Connecting to MongoDB...');

    // Use 15 sec timeout for Atlas/production; keep 3 sec fast-fail for local dev fallback
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: isProduction ? 15000 : 3000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (isProduction) {
      console.error(`MongoDB connection failed (${error.message}).`);
      process.exit(1);
    }

    console.warn(`Local MongoDB connection failed (${error.message}).`);
    console.log('Fallback: Starting MongoDB Memory Server for zero-config local development...');

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 60000
        }
      });
      const mongoUri = mongoServer.getUri();

      const conn = await mongoose.connect(mongoUri);
      console.log(`In-Memory MongoDB Connected successfully: ${conn.connection.host}`);
    } catch (memErr) {
      console.error(`MongoDB Memory Server fallback error: ${memErr.message}`);
      process.exit(1);
    }
  }

  // Only auto-seed automatically in local development
  if (!isProduction) {
    try {
      const seedData = require('../seed');
      await seedData(false);
    } catch (seedErr) {
      console.error('Auto seed check error:', seedErr.message);
    }
  }
};

module.exports = connectDB;
