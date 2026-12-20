import jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/server-config.js';
import userRepository from '../repository/user.repository.js';
import { socketMiddleware } from '../utils/common/socket-wrappers.js';
import { unauthorizedError } from '../utils/errors/client-errors.js';

// socket.io middleware: runs once per connection, before 'connection' fires.
// The client sends the same JWT used for the REST API in the handshake:
//   io({ auth: { token } })
// On success the verified user id is stored on socket.userId; handlers must
// use it instead of any user id sent by the client.
// Errors (bad/expired token, ...) are mapped by socketMiddleware.
export const socketAuthenticated = socketMiddleware(async (socket) => {
  const token = socket.handshake.auth?.token;

  if (!token) throw unauthorizedError('No token provided');

  // Throws JsonWebTokenError / TokenExpiredError
  const payload = jwt.verify(token, JWT_SECRET);

  const user = await userRepository.getById(payload.id);

  if (!user) throw unauthorizedError('User no longer exists');

  socket.userId = user.id;
});
