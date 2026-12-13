import { StatusCodes } from 'http-status-codes';

import userRepository from '../repository/user.repository.js';
import { createJWT } from '../utils/common/auth-utils.js';
import ClientError from '../utils/errors/client.error.js';
import ValidationError from '../utils/errors/validation.error.js';

export const signupService = async (data) => {
  try {
    const newUser = await userRepository.create(data);

    const user = newUser.toObject();
    delete user.password;

    return user;
  } catch (err) {
    console.log('User service error', err);

    if (err.name === 'ValidationError') {
      throw new ValidationError(
        {
          error: err.errors
        },
        err.message
      );
    }

    // Mongoose wraps the duplicate key error, so the code is on err.cause
    if (err.code === 11000 || err.cause?.code === 11000) {
      throw new ValidationError(
        {
          error: ['A user with same email or username already exists']
        },
        'A user with same email or username already exists'
      );
    }

    throw err;
  }
};

export const signinService = async (data) => {
  try {
    const user = await userRepository.getUserByEmail(data.email);

    if (!user) {
      throw new ClientError({
        explanation: 'Invalid data send by client',
        message: 'No registered user found by email',
        statusCode: StatusCodes.NOT_FOUND
      });
    }

    // match the password  with the hash password

    const isMatch = user.comparePassword(data.password);

    if (!isMatch) {
      throw new ClientError({
        explanation: 'Invalid data sent by client',
        message: 'Invalid password, please try again',
        statusCode: StatusCodes.BAD_REQUEST
      });
    }

    return {
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      token: createJWT({ id: user._id, email: user.email })
    };
  } catch (err) {
    console.log('User service error', err);

    throw err;
  }
};
