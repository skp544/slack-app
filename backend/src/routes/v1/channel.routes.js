import { Router } from 'express';

import { getChannelById } from '../../controllers/channel.controller.js';
import { isAuthenticated } from '../../middlewares/auth.middleware.js';

const channelRouter = Router();

channelRouter.get('/:channelId', isAuthenticated, getChannelById);

export default channelRouter;
