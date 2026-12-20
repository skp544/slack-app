import { StatusCodes } from 'http-status-codes';

import userRepository from '../repository/user.repository.js';
import { createJWT } from '../utils/common/auth-utils.js';
import ClientError from '../utils/errors/client.error.js';

export const signupService = async (data) => {
  const newUser = await userRepository.create(data);

  const user = newUser.toObject();
  delete user.password;

  return user;
};

// Same error for unknown email and wrong password, so it doesn't reveal
// which emails are registered
const invalidCredentialsError = () =>
  new ClientError({
    explanation: 'Invalid data sent by client',
    message: 'Invalid email or password',
    statusCode: StatusCodes.UNAUTHORIZED
  });

export const signinService = async (data) => {
  const user = await userRepository.getUserByEmail(data.email);

  if (!user) {
    throw invalidCredentialsError();
  }

  // match the password  with the hash password

  // comparePassword is async (bcrypt.compare); without await the Promise is always truthy
  const isMatch = await user.comparePassword(data.password);

  if (!isMatch) {
    throw invalidCredentialsError();
  }

  return {
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    token: createJWT({ id: user._id, email: user.email })
  };
};
