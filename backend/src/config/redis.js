import Redis from 'ioredis';
import env from './env.js';
import logger from './logger.js';

/**
 * Redis Cache Client
 *
 * Gracefully handles Redis being unavailable — all cache operations
 * become no-ops, so the app works fine without Redis installed.
 */

let redisClient = null;
let isRedisConnected = false;

const REDIS_URL = env.REDIS_URL || 'redis://localhost:6379';
const DEFAULT_TTL = 120; // 2 minutes

/**
 * Initialize the Redis connection.
 * Returns silently if Redis is unavailable.
 */
export const connectRedis = async () => {
  try {
    redisClient = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => {
        if (times > 2) return null; // Stop retrying after 2 attempts
        return Math.min(times * 200, 1000);
      },
      connectTimeout: 3000,
      lazyConnect: true,
    });

    redisClient.on('connect', () => {
      isRedisConnected = true;
      logger.info('✅ Redis connected');
    });

    redisClient.on('error', (err) => {
      if (isRedisConnected) {
        logger.warn(`Redis error: ${err.message}`);
      }
      isRedisConnected = false;
    });

    redisClient.on('close', () => {
      isRedisConnected = false;
    });

    await redisClient.connect();
  } catch (error) {
    logger.warn(`⚠️  Redis not available (${error.message}). Running without cache.`);
    isRedisConnected = false;
    redisClient = null;
  }
};

/**
 * Get a value from cache.
 * @param {string} key - Cache key
 * @returns {any|null} Parsed value or null if not cached
 */
export const cacheGet = async (key) => {
  if (!isRedisConnected || !redisClient) return null;
  try {
    const data = await redisClient.get(key);
    if (data) {
      logger.debug(`Cache HIT: ${key}`);
      return JSON.parse(data);
    }
    logger.debug(`Cache MISS: ${key}`);
    return null;
  } catch (error) {
    logger.warn(`Cache get error: ${error.message}`);
    return null;
  }
};

/**
 * Set a value in cache with TTL.
 * @param {string} key - Cache key
 * @param {any} value - Value to cache (will be JSON-serialized)
 * @param {number} ttl - Time-to-live in seconds (default: 120)
 */
export const cacheSet = async (key, value, ttl = DEFAULT_TTL) => {
  if (!isRedisConnected || !redisClient) return;
  try {
    await redisClient.setex(key, ttl, JSON.stringify(value));
    logger.debug(`Cache SET: ${key} (TTL: ${ttl}s)`);
  } catch (error) {
    logger.warn(`Cache set error: ${error.message}`);
  }
};

/**
 * Delete a specific key from cache.
 * @param {string} key - Cache key to delete
 */
export const cacheDel = async (key) => {
  if (!isRedisConnected || !redisClient) return;
  try {
    await redisClient.del(key);
    logger.debug(`Cache DEL: ${key}`);
  } catch (error) {
    logger.warn(`Cache del error: ${error.message}`);
  }
};

/**
 * Delete all keys matching a pattern (e.g., "tasks:userId:*").
 * @param {string} pattern - Redis key pattern with wildcards
 */
export const cacheDelPattern = async (pattern) => {
  if (!isRedisConnected || !redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
      logger.debug(`Cache DEL pattern: ${pattern} (${keys.length} keys)`);
    }
  } catch (error) {
    logger.warn(`Cache del pattern error: ${error.message}`);
  }
};

/**
 * Check if Redis is currently connected.
 * @returns {boolean}
 */
export const isConnected = () => isRedisConnected;

/**
 * Gracefully disconnect Redis.
 */
export const disconnectRedis = async () => {
  if (redisClient) {
    await redisClient.quit();
    logger.info('Redis disconnected');
  }
};

export default {
  connectRedis,
  cacheGet,
  cacheSet,
  cacheDel,
  cacheDelPattern,
  isConnected,
  disconnectRedis,
};
