import { StatusCodes } from 'http-status-codes';

const INTERNAL = {
  statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
  message: 'Internal Server Error'
};

// Mongoose wraps the driver's duplicate key error, so the details may be on err.cause
const findDuplicateKeyError = (err) =>
  [err, err.cause].find((e) => e?.code === 11000);

const DB_UNAVAILABLE_ERRORS = new Set([
  'MongooseServerSelectionError',
  'MongoServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoNotConnectedError'
]);

/**
 * Turns anything that can be thrown into { statusCode, message, explanation }.
 *
 * Shared by the express error middleware and the socket.io wrappers, so a
 * given error produces the same message over HTTP and over a socket.
 * Unknown errors become a generic 500 and never leak their message.
 */
export const normalizeError = (err) => {
  if (!err || typeof err !== 'object') return INTERNAL;

  // Our own errors (ClientError and friends) already carry everything
  if (err.statusCode && err.explanation) {
    return {
      statusCode: err.statusCode,
      message: err.message,
      explanation: err.explanation
    };
  }

  switch (err.name) {
    // jsonwebtoken
    case 'TokenExpiredError':
      return {
        statusCode: StatusCodes.UNAUTHORIZED,
        message: 'Token expired, please sign in again'
      };

    case 'JsonWebTokenError':
    case 'NotBeforeError':
      return { statusCode: StatusCodes.UNAUTHORIZED, message: 'Invalid token' };

    // zod
    case 'ZodError':
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        message: 'Validation error',
        explanation: err.issues.map(
          (issue) => `${issue.path.join('.')}: ${issue.message}`
        )
      };

    // mongoose schema validation
    case 'ValidationError':
      if (err.errors) {
        return {
          statusCode: StatusCodes.BAD_REQUEST,
          message: 'Validation error',
          explanation: Object.values(err.errors).map((e) => e.message)
        };
      }
      break;

    // e.g. a malformed ObjectId in a URL
    case 'CastError':
      return {
        statusCode: StatusCodes.BAD_REQUEST,
        message: `Invalid value for ${err.path}`
      };

    case 'DocumentNotFoundError':
      return { statusCode: StatusCodes.NOT_FOUND, message: 'Not found' };
  }

  const duplicate = findDuplicateKeyError(err);

  if (duplicate) {
    const fields = Object.keys(
      duplicate.keyPattern ?? duplicate.keyValue ?? {}
    );

    return {
      statusCode: StatusCodes.CONFLICT,
      message: fields.length
        ? `A record with this ${fields.join(' / ')} already exists`
        : 'Record already exists'
    };
  }

  if (DB_UNAVAILABLE_ERRORS.has(err.name)) {
    return {
      statusCode: StatusCodes.SERVICE_UNAVAILABLE,
      message: 'Database unavailable, please try again later'
    };
  }

  // Errors from express itself / body-parser (bad JSON, payload too large...)
  // are safe to show: they set `expose` for anything below 500
  if (err.expose && err.statusCode >= 400 && err.statusCode < 500) {
    return {
      statusCode: err.statusCode,
      message:
        err.type === 'entity.parse.failed' ? 'Malformed JSON body' : err.message
    };
  }

  return INTERNAL;
};
