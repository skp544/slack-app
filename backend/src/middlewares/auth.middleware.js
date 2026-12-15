import { StatusCodes } from 'http-status-codes';
import jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/server-config,js';
import userRepository from '../repository/user.repository';
import {
  customErrorResponse,
  internalServerErrorResponse
} from '../utils/common/response-object.js';

export const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.headers['X-access-token'];

    if (!token) {
      return res.status(StatusCodes.FORBIDDEN).json(
        customErrorResponse({
          explanation: 'Invalid data sent by client',
          message: 'No token provided'
        })
      );
    }

    const response = jwt.verify(token, JWT_SECRET);

    if (!response) {
      return res.status(StatusCodes.FORBIDDEN).json(
        customErrorResponse({
          explanation: 'Invalid data sent by client',
          message: 'No token provided'
        })
      );
    }

    const user = await userRepository.getById(response.id);

    req.user = user.id;

    next();
  } catch (err) {
    console.log('Auth middleware error: ', err);

    if (err.name === 'JsonWebTokenError') {
      return res.status(StatusCodes.FORBIDDEN).json(
        customErrorResponse({
          explanation: 'Invalid data sent by client',
          message: 'No token provided'
        })
      );
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
