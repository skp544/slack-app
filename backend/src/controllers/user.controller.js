import { StatusCodes } from 'http-status-codes';

import { signinService, signupService } from '../services/user.service.js';
import {
  customErrorResponse,
  internalServerErrorResponse,
  successResponse
} from '../utils/common/response-object.js';

export const signUp = async (req, res) => {
  try {
    const user = await signupService(req.body);

    return res
      .status(StatusCodes.CREATED)
      .json(successResponse(user, 'User created successfully'));
  } catch (err) {
    console.log('User controller error: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const signIn = async (req, res) => {
  try {
    const response = await signinService(req.body);

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'User Signed in Successfully'));
  } catch (err) {
    console.log('User controller error: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
