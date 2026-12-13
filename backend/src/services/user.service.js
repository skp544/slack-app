import userRepository from '../repository/user.repository.js';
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
