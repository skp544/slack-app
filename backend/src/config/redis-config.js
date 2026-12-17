import { REDIS_HOST, REDIS_PORT } from './server-config.js';

export const redisConfig = {
  host: REDIS_HOST,
  port: REDIS_PORT,
  // Required by BullMQ workers (blocking commands must not be retried-out)
  maxRetriesPerRequest: null
};
