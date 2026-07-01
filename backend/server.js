import app from './src/app.js';
import connectDB from './src/config/db.js';
import { connectRedis, disconnectRedis } from './src/config/redis.js';
import env from './src/config/env.js';
import logger from './src/config/logger.js';

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  // Connect to Redis (optional — gracefully handles unavailability)
  await connectRedis();

  // Start Express server
  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`📚 API Docs:   http://localhost:${env.PORT}/api-docs`);
    logger.info(`❤️  Health:     http://localhost:${env.PORT}/health`);
    logger.info(`🔗 API Base:   http://localhost:${env.PORT}/api/v1`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    logger.error(`UNHANDLED REJECTION: ${err.message}`, { stack: err.stack });
    server.close(() => {
      process.exit(1);
    });
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    logger.error(`UNCAUGHT EXCEPTION: ${err.message}`, { stack: err.stack });
    server.close(() => {
      process.exit(1);
    });
  });

  // Graceful shutdown
  const gracefulShutdown = async (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    await disconnectRedis();
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

startServer();
