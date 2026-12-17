import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { StatusCodes } from 'http-status-codes';

import {
  BULL_BOARD_PATH,
  bullBoardRouter
} from './config/bull-board-config.js';
import apiRouter from './routes/api.routes.js';

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(BULL_BOARD_PATH, bullBoardRouter);

app.get('/ping', (req, res) => {
  return res.status(StatusCodes.OK).json({ success: true, message: 'pong' });
});

app.use('/api', apiRouter);

export default app;
