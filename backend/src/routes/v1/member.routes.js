import { Router } from 'express';

import { isMemberPartOfWorkspace } from '../../controllers/member.controller.js';
import { isAuthenticated } from '../../middlewares/auth.middleware.js';

const memberRouter = Router();

memberRouter.get(
  '/workspace/:workspaceId',
  isAuthenticated,
  isMemberPartOfWorkspace
);

export default memberRouter;
