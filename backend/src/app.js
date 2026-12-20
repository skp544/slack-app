import path from 'node:path';

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { StatusCodes } from 'http-status-codes';

import {
  BULL_BOARD_PATH,
  bullBoardRouter
} from './config/bull-board-config.js';
import {
  errorHandler,
  notFoundHandler
} from './middlewares/error.middleware.js';
import apiRouter from './routes/api.routes.js';

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Playground UI (public/index.html)
app.use(express.static(path.join(import.meta.dirname, '..', 'public')));

app.use(BULL_BOARD_PATH, bullBoardRouter);

app.get('/ping', (req, res) => {
  return res.status(StatusCodes.OK).json({ success: true, message: 'pong' });
});

app.use('/api', apiRouter);

// Must stay last: unmatched routes -> 404, then every error -> JSON response
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
