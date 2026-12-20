import { StatusCodes } from 'http-status-codes';

import ClientError from './client.error.js';

const DEFAULT_EXPLANATION = 'Invalid data sent from client';

const createClientError = (statusCode) => (message, explanation) =>
  new ClientError({
    explanation: explanation ?? DEFAULT_EXPLANATION,
    message,
    statusCode
  });

export const notFoundError = (message = 'Not found', explanation) =>
  createClientError(StatusCodes.NOT_FOUND)(message, explanation);

export const unauthorizedError = (message = 'Unauthorized', explanation) =>
  createClientError(StatusCodes.UNAUTHORIZED)(message, explanation);

export const forbiddenError = (message = 'Forbidden', explanation) =>
  createClientError(StatusCodes.FORBIDDEN)(message, explanation);
