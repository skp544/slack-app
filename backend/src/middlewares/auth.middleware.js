import { StatusCodes } from 'http-status-codes';
import jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/server-config.js';
import userRepository from '../repository/user.repository.js';
import {
  customErrorResponse,
  internalServerErrorResponse
} from '../utils/common/response-object.js';

const unauthorized = (res, message) =>
  res.status(StatusCodes.UNAUTHORIZED).json(
    customErrorResponse({
      explanation: 'Invalid data sent by client',
      message
    })
  );

export const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.headers['x-access-token'];

    if (!token) {
      return unauthorized(res, 'No token provided');
    }

    // Throws if the token is invalid or expired
    const response = jwt.verify(token, JWT_SECRET);

    const user = await userRepository.getById(response.id);

    if (!user) {
      return unauthorized(res, 'User no longer exists');
    }

    req.user = user.id;

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Token expired, please sign in again');
    }

    if (err.name === 'JsonWebTokenError') {
      return unauthorized(res, 'Invalid token');
    }

    console.log('Auth middleware error: ', err);

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
