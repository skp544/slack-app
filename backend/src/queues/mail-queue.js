import { Queue } from 'bullmq';

import { redisConfig } from '../config/redis-config.js';

export const MAIL_QUEUE_NAME = 'mailQueue';

export default new Queue(MAIL_QUEUE_NAME, {
  connection: redisConfig
});
