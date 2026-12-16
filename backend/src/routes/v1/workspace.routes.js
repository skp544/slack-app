import { Router } from 'express';

import {
  addChannelToWorkspace,
  addMemberToWorkspace,
  createWorkspace,
  deleteWorkspace,
  getWorkspace,
  getWorkspaceByJoinCode,
  getWorkspaceUserIsMemberOf,
  updateWorkspace
} from '../../controllers/workspace.controller.js';
import { isAuthenticated } from '../../middlewares/auth.middleware.js';
import {
  addChannelToWorkspaceSchema,
  addMemberToWorkspaceSchema,
  createWorkspaceSchema,
  updateWorkspaceSchema
} from '../../validators/workspace.schema.js';
import { validate } from '../../validators/zod-validator.js';

const workspaceRouter = Router();

workspaceRouter.post(
  '/',
  isAuthenticated,
  validate(createWorkspaceSchema),
  createWorkspace
);

workspaceRouter.get('/', isAuthenticated, getWorkspaceUserIsMemberOf);

// Must be registered before '/:workspaceId' so 'join' isn't read as an id
workspaceRouter.get('/join/:joinCode', isAuthenticated, getWorkspaceByJoinCode);

workspaceRouter.put(
  '/:workspaceId',
  isAuthenticated,
  validate(updateWorkspaceSchema),
  updateWorkspace
);

workspaceRouter.post(
  '/:workspaceId/members',
  isAuthenticated,
  validate(addMemberToWorkspaceSchema),
  addMemberToWorkspace
);

workspaceRouter.post(
  '/:workspaceId/channels',
  isAuthenticated,
  validate(addChannelToWorkspaceSchema),
  addChannelToWorkspace
);

workspaceRouter.delete('/:workspaceId', isAuthenticated, deleteWorkspace);

workspaceRouter.get('/:workspaceId', isAuthenticated, getWorkspace);

export default workspaceRouter;
