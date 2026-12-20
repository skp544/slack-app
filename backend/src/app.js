import path from 'node:path';

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { StatusCodes } from 'http-status-codes';
import morgan from 'morgan';

import {
  BULL_BOARD_PATH,
  bullBoardRouter
} from './config/bull-board-config.js';
import { morganStream } from './config/logger-config.js';
import {
  errorHandler,
  notFoundHandler
} from './middlewares/error.middleware.js';
import apiRouter from './routes/api.routes.js';

const app = express();

app.use(cors());
app.use(helmet());
// Playground UI (public/index.html)
app.use(express.static(path.join(import.meta.dirname, '..', 'public')));

// Request log: before the body parsers so malformed bodies are logged too,
// and after static so asset requests don't flood it
app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms', {
    stream: morganStream
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(BULL_BOARD_PATH, bullBoardRouter);

app.get('/ping', (req, res) => {
  return res.status(StatusCodes.OK).json({ success: true, message: 'pong' });
});

app.use('/api', apiRouter);

// Must stay last: unmatched routes -> 404, then every error -> JSON response
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
