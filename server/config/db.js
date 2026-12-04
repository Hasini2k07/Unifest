const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college_event_db';
    console.log(`Connecting to MongoDB at: ${connStr}`);
    
    // Attempt standard connection with 3 sec timeout
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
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

  // Ensure default admin & student accounts exist in DB
  try {
    const seedData = require('../seed');
    await seedData(false);
  } catch (seedErr) {
    console.error('Auto seed check error:', seedErr.message);
  }
};

module.exports = connectDB;
