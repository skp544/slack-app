import mailQueue from '../queues/mail-queue.js';

export const addEmailToMailQueue = async (emailData) => {
  try {
    await mailQueue.add('sendMail', emailData);

    console.log('email added to queue');
  } catch (err) {
    console.log('Add email to mail queue error', err);
  }
};
