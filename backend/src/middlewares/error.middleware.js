import logger from '../config/logger-config.js';
import { NODE_ENV } from '../config/server-config.js';
import { errorResponse } from '../utils/common/response-object.js';
import { notFoundError } from '../utils/errors/client-errors.js';
import { normalizeError } from '../utils/errors/error-mapper.js';

// Mounted after all routes: anything that no route handled is a 404
export const notFoundHandler = (req, res, next) =>
  next(notFoundError(`Route not found: ${req.method} ${req.originalUrl}`));

// The single place errors become HTTP responses. Express 5 forwards errors
// thrown (or rejected) in async handlers here, so controllers, services and
// middlewares can just throw instead of wrapping everything in try/catch.
// The 4-argument signature is what makes express treat this as an error handler.

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const { statusCode, message, explanation } = normalizeError(err);

  if (statusCode >= 500) {
    logger.error(`[${req.method} ${req.originalUrl}] ${message}`, err);
  } else {
    logger.warn(`[${req.method} ${req.originalUrl}] ${statusCode} ${message}`);
  }

  return errorResponse({
    res,
    statusCode,
    message,
    // errorResponse falls back to `message` when this is undefined. Unknown
    // errors only expose their real message while developing.
    explanation:
      explanation ??
      (statusCode >= 500 && NODE_ENV !== 'production'
        ? err?.message
        : undefined)
  });
};
