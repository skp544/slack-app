import { Worker } from 'bullmq';

import logger from '../config/logger-config.js';
import { mailer } from '../config/mail-config.js';
import { redisConfig } from '../config/redis-config.js';
import { MAIL_QUEUE_NAME } from '../queues/mail-queue.js';

new Worker(
  MAIL_QUEUE_NAME,
  async (job) => {
    const emailData = job.data;

    // Don't log the whole payload: it contains the email body
    logger.info(`processing email to ${emailData.to}`);

    try {
      const response = await mailer.sendMail(emailData);

      logger.info(`email sent: ${response.messageId}`);
    } catch (err) {
      logger.error('Error in mail processor', err);
      // Rethrow so BullMQ marks the job as failed instead of completed
      throw err;
    }
  },
  { connection: redisConfig }
);
