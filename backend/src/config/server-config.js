import 'dotenv/config';

export const PORT = process.env.PORT || 3006;

export const NODE_ENV = process.env.NODE_ENV || 'development';

export const DEV_DB_URL = process.env.DEV_DB_URL;

export const PROD_DB_URL = process.env.PROD_DB_URL;

export const JWT_SECRET = process.env.JWT_SECRET;

export const JWT_EXPIRY = process.env.JWT_EXPIRY || '1d';

export const MAIL_HOST = process.env.MAIL_HOST || 'localhost';

export const MAIL_PORT = Number(process.env.MAIL_PORT) || 1025;

export const MAIL_SECURE = process.env.MAIL_SECURE === 'true';

export const MAIL_PASSWORD = process.env.MAIL_PASSWORD;

export const MAIL_ID = process.env.MAIL_ID;

export const MAIL_FROM =
  process.env.MAIL_FROM || '"Slack App" <noreply@slackapp.local>';

export const REDIS_HOST = process.env.REDIS_HOST || 'localhost';

export const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;
