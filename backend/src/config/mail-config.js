import nodemailer from 'nodemailer';

import {
  MAIL_HOST,
  MAIL_ID,
  MAIL_PASSWORD,
  MAIL_PORT,
  MAIL_SECURE
} from './server-config.js';

// MailHog accepts any mail without auth, so credentials are only sent when set.
export const mailer = nodemailer.createTransport({
  host: MAIL_HOST,
  port: MAIL_PORT,
  secure: MAIL_SECURE,
  ...(MAIL_ID && MAIL_PASSWORD
    ? { auth: { user: MAIL_ID, pass: MAIL_PASSWORD } }
    : {})
});
