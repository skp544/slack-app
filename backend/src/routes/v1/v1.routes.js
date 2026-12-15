import { Router } from 'express';

import userRouter from './user.routes.js';
import workspaceRouter from './workspace.routes.js';

const v1Router = Router();

v1Router.use('/users', userRouter);

v1Router.use('/workspace', workspaceRouter);

export default v1Router;
