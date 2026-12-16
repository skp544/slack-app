import { Router } from 'express';

import {
  createWorkspace,
  deleteWorkspace,
  getWorkspace,
  getWorkspaceUserIsMemberOf
} from '../../controllers/workspace.controller.js';
import { isAuthenticated } from '../../middlewares/auth.middleware.js';
import { createWorkspaceSchema } from '../../validators/workspace.schema.js';
import { validate } from '../../validators/zod-validator.js';

const workspaceRouter = Router();

workspaceRouter.post(
  '/',
  isAuthenticated,
  validate(createWorkspaceSchema),
  createWorkspace
);

workspaceRouter.get('/', isAuthenticated, getWorkspaceUserIsMemberOf);

workspaceRouter.delete('/:workspaceId', isAuthenticated, deleteWorkspace);

workspaceRouter.get('/:workspaceId', isAuthenticated, getWorkspace);

export default workspaceRouter;
