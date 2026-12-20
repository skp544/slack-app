import { StatusCodes } from 'http-status-codes';

import { signinService, signupService } from '../services/user.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const signUp = async (req, res) => {
  const user = await signupService(req.body);

  return res
    .status(StatusCodes.CREATED)
    .json(successResponse(user, 'User created successfully'));
};

export const signIn = async (req, res) => {
  const response = await signinService(req.body);

  return res
    .status(StatusCodes.OK)
    .json(successResponse(response, 'User Signed in Successfully'));
};
