import jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/server-config.js';
import userRepository from '../repository/user.repository.js';

// socket.io middleware: runs once per connection, before 'connection' fires.
// The client sends the same JWT used for the REST API in the handshake:
//   io({ auth: { token } })
// On success the verified user id is stored on socket.userId; handlers must
// use it instead of any user id sent by the client.
export const socketAuthenticated = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('No token provided'));
    }

    const payload = jwt.verify(token, JWT_SECRET);

    const user = await userRepository.getById(payload.id);

    if (!user) {
      return next(new Error('User no longer exists'));
    }

    socket.userId = user.id;

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new Error('Token expired, please sign in again'));
    }

    if (err.name === 'JsonWebTokenError') {
      return next(new Error('Invalid token'));
    }

    console.log('Socket auth middleware error: ', err);

    next(new Error('Internal Server Error'));
  }
};
