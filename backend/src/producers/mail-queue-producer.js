import logger from '../config/logger-config.js';
import mailQueue from '../queues/mail-queue.js';

export const addEmailToMailQueue = async (emailData) => {
  try {
    await mailQueue.add('sendMail', emailData);

    logger.info('email added to queue');
  } catch (err) {
    logger.error('Add email to mail queue error', err);
  }
};
