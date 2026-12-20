import mongoose from 'mongoose';

import logger from './logger-config.js';
import { DEV_DB_URL, NODE_ENV, PROD_DB_URL } from './server-config.js';

export default async function connectDB() {
  try {
    if (NODE_ENV === 'development') {
      await mongoose.connect(DEV_DB_URL);
    } else if (NODE_ENV === 'production') {
      await mongoose.connect(PROD_DB_URL);
    }

    logger.info(`Connected to mongodb database from ${NODE_ENV} environment`);
  } catch (err) {
    logger.error('Failed to connect to DB', err);
  }
}
