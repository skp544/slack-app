import { Router } from 'express';

import channelRouter from './channel.routes.js';
import memberRouter from './member.routes.js';
import messageRouter from './messages.routes.js';
import userRouter from './user.routes.js';
import workspaceRouter from './workspace.routes.js';

const v1Router = Router();

v1Router.use('/users', userRouter);

v1Router.use('/workspace', workspaceRouter);

v1Router.use('/channels', channelRouter);

v1Router.use('/members', memberRouter);

// GET /api/v1/messages/:channelId
v1Router.use('/', messageRouter);

export default v1Router;
