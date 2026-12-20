import { Router } from 'express';

import { getMessages } from '../../controllers/message.controller.js';
import { isAuthenticated } from '../../middlewares/auth.middleware.js';

const messageRouter = Router();

messageRouter.get('/messages/:channelId', isAuthenticated, getMessages);

export default messageRouter;
