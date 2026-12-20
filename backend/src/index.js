import './processors/mail-processor.js';

import { createServer } from 'http';
import { Server } from 'socket.io';

import app from './app.js';
import connectDB from './config/db-config.js';
import logger from './config/logger-config.js';
import { PORT } from './config/server-config.js';
import channelSocketHandlers from './controllers/channel-socket.controller.js';
import messageHandlers from './controllers/message-socket.controller.js';
import { socketAuthenticated } from './middlewares/socket-auth.middleware.js';

const server = createServer(app);

const io = new Server(server);

io.use(socketAuthenticated);

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id} (user ${socket.userId})`);
  messageHandlers(io, socket);
  channelSocketHandlers(io, socket);
});

async function startServer() {
  await connectDB();
  server.listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
