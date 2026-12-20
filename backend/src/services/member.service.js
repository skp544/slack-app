import userRepository from '../repository/user.repository.js';
import workspaceRepository from '../repository/workspace.repository.js';
import {
  notFoundError,
  unauthorizedError
} from '../utils/errors/client-errors.js';
import { isUserMemberOfWorkspace } from './workspace.service.js';

export const isMemberPartOfWorkspaceService = async (workspaceId, memberId) => {
  const workspace = await workspaceRepository.getById(workspaceId);

  if (!workspace) {
    throw notFoundError('Workspace not found!');
  }

  const user = await userRepository.getById(memberId);

  if (!user) {
    throw notFoundError('Member not found');
  }

  const isUserMember = await isUserMemberOfWorkspace(workspace, memberId);

  if (!isUserMember) {
    throw unauthorizedError(
      'User is not a member of workspace',
      'User is not a member of the workspace'
    );
  }

  return user;
};
