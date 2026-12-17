import { Router } from 'express';

import channelRouter from './channel.routes.js';
import userRouter from './user.routes.js';
import workspaceRouter from './workspace.routes.js';

const v1Router = Router();

v1Router.use('/users', userRouter);

v1Router.use('/workspace', workspaceRouter);

v1Router.use('/channels', channelRouter);

export default v1Router;
