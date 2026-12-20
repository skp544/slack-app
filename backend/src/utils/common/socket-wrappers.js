import logger from '../../config/logger-config.js';
import { normalizeError } from '../errors/error-mapper.js';

/**
 * Wraps a socket.io event handler so a thrown error is reported to the
 * client through the ack callback instead of becoming an unhandled rejection.
 * Socket.io has no equivalent of express's error middleware, so this is it.
 */
export const socketEventHandler = (handler) => async (data, cb) => {
  try {
    await handler(data, cb);
  } catch (err) {
    const { statusCode, message, explanation } = normalizeError(err);

    if (statusCode >= 500) {
      logger.error(`[socket event] ${message}`, err);
    } else {
      logger.warn(`[socket event] ${statusCode} ${message}`);
    }

    if (typeof cb === 'function') {
      cb({ success: false, message, statusCode, explanation });
    }
  }
};

/**
 * Same idea for io.use(...) middlewares: the handler may throw, and the error
 * is passed to next() so the client gets a `connect_error` with a clean message.
 */
export const socketMiddleware = (handler) => async (socket, next) => {
  try {
    await handler(socket);
  } catch (err) {
    const { statusCode, message } = normalizeError(err);

    if (statusCode >= 500) {
      logger.error(`[socket middleware] ${message}`, err);
    }

    const socketError = new Error(message);
    socketError.data = { statusCode };

    return next(socketError);
  }

  next();
};
