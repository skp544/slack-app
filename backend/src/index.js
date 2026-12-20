import './processors/mail-processor.js';

import { createServer } from 'http';
import { Server } from 'socket.io';

import app from './app.js';
import connectDB from './config/db-config.js';
import { PORT } from './config/server-config.js';

const server = createServer(app);

const io = new Server(server);

io.on('connection', (socket) => {
  console.log('a user connected', socket.id);
});

async function startServer() {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
