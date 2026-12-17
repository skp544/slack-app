import { Worker } from 'bullmq';

import { mailer } from '../config/mail-config.js';
import { redisConfig } from '../config/redis-config.js';
import { MAIL_QUEUE_NAME } from '../queues/mail-queue.js';

new Worker(
  MAIL_QUEUE_NAME,
  async (job) => {
    const emailData = job.data;

    console.log('processing email', emailData);

    try {
      const response = await mailer.sendMail(emailData);

      console.log('email sent', response);
    } catch (err) {
      console.log('Error in mail processor', err);
      // Rethrow so BullMQ marks the job as failed instead of completed
      throw err;
    }
  },
  { connection: redisConfig }
);
