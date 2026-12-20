import jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/server-config.js';
import userRepository from '../repository/user.repository.js';
import { unauthorizedError } from '../utils/errors/client-errors.js';

export const isAuthenticated = async (req, res, next) => {
  const token = req.headers['x-access-token'];

  if (!token) throw unauthorizedError('No token provided');

  // Throws JsonWebTokenError / TokenExpiredError, which the global error
  // middleware turns into a 401
  const payload = jwt.verify(token, JWT_SECRET);

  const user = await userRepository.getById(payload.id);

  if (!user) throw unauthorizedError('User no longer exists');

  req.user = user.id;

  next();
};
