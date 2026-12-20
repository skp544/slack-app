import path from 'node:path';

import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

import { NODE_ENV } from './server-config.js';

const LOG_DIR =
  process.env.LOG_DIR || path.join(import.meta.dirname, '..', '..', 'logs');

// 'http' includes the morgan request lines; use LOG_LEVEL=debug for more
const LOG_LEVEL = process.env.LOG_LEVEL || 'http';

// A new file per day, and files older than this many days are deleted
// automatically by winston-daily-rotate-file when it rotates
const LOG_RETENTION = process.env.LOG_RETENTION || '5d';

const lineFormat = winston.format.printf(
  ({ timestamp, level, message, stack }) =>
    `${timestamp} ${level}: ${message}${stack ? `\n${stack}` : ''}`
);

const baseFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  // Lets logger.error('message', err) print the stack trace
  winston.format.errors({ stack: true }),
  winston.format.splat()
);

const rotatingFile = (filename, options = {}) =>
  new DailyRotateFile({
    dirname: LOG_DIR,
    filename,
    datePattern: 'YYYY-MM-DD',
    maxFiles: LOG_RETENTION,
    ...options
  });

const logger = winston.createLogger({
  level: LOG_LEVEL,
  format: winston.format.combine(baseFormat, lineFormat),
  transports: [
    // everything: app-2026-12-20.log
    rotatingFile('app-%DATE%.log'),
    // errors only: error-2026-12-20.log
    rotatingFile('error-%DATE%.log', { level: 'error' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        baseFormat,
        lineFormat
      ),
      silent: NODE_ENV === 'test'
    })
  ],
  // Crashes are written to the log before the process exits
  exceptionHandlers: [rotatingFile('exceptions-%DATE%.log')],
  rejectionHandlers: [rotatingFile('exceptions-%DATE%.log')]
});

// Stream for morgan: each request line becomes a logger.http entry
export const morganStream = {
  write: (line) => logger.http(line.trim())
};

export default logger;
