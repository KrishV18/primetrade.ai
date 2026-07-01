import mongoose from 'mongoose';
import env from './env.js';
import logger from './logger.js';

const connectDB = async () => {
  try {
    let uri = env.MONGO_URI;

    // Try connecting to the configured MongoDB URI first
    // If it fails, fall back to mongodb-memory-server
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      logger.info(`✅ MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    } catch (connError) {
      logger.warn('⚠️  Local MongoDB not available. Starting in-memory MongoDB...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      await mongoose.connect(uri);
      logger.info(`✅ In-memory MongoDB started: ${mongoose.connection.name}`);
      logger.warn('   Data will not persist after server restart.');

      // Store reference for cleanup
      process.mongod = mongod;
    }
  } catch (error) {
    logger.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown
mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

process.on('SIGINT', async () => {
  await mongoose.connection.close();
  if (process.mongod) {
    await process.mongod.stop();
  }
  logger.info('MongoDB connection closed due to app termination');
  process.exit(0);
});

export default connectDB;
