import { StatusCodes } from 'http-status-codes';

import { signinService, signupService } from '../services/user.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const signUp = async (req, res) => {
  const user = await signupService(req.body);

  return successResponse({
    res,
    statusCode: StatusCodes.CREATED,
    data: user,
    message: 'User created successfully'
  });
};

export const signIn = async (req, res) => {
  const response = await signinService(req.body);

  return successResponse({
    res,
    data: response,
    message: 'User Signed in Successfully'
  });
};
