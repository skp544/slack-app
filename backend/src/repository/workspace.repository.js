import { StatusCodes } from 'http-status-codes';

import UserModel from '../schema/user.model.js';
import WorkspaceModel from '../schema/workspace.model.js';
import ClientError from '../utils//errors/client.error.js';
import crudRepository from './crud.repository.js';

const workspaceRepository = {
  ...crudRepository(WorkspaceModel),

  getWorkspaceByName: async (name) => {
    const workspace = await WorkspaceModel.findOne({ name });

    if (!workspace) {
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'Workspace not found',
        statusCode: StatusCodes.NOT_FOUND
      });
    }

    return workspace;
  },

  getWorkspaceByJoinCode: async (joinCode) => {
    const workspace = await WorkspaceModel.findOne({ joinCode });

    if (!workspace) {
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'Workspace not found',
        statusCode: StatusCodes.NOT_FOUND
      });
    }

    return workspace;
  },

  addMemberToWorkspace: async (workspaceId, memberId, role) => {
    const workspace = await WorkspaceModel.findById(workspaceId);

    if (!workspace) {
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'Workspace not found',
        statusCode: StatusCodes.NOT_FOUND
      });
    }

    const isValidUser = await UserModel.findById(memberId);

    if (!isValidUser) {
      throw new ClientError({
        explanation: 'Invalid data sent from the client',
        message: 'User not found',
        statusCode: StatusCodes.NOT_FOUND
      });
    }

    const isMemberAlreadyPartOfWorkspace = workspace.members.find(
      (member) => member.memberId === memberId
    );

    if (isMemberAlreadyPartOfWorkspace) {
      throw new ClientError({
        explanation: 'Invalid data sent from the client',
        message: 'User already exists in the workspace',
        statusCode: StatusCodes.FORBIDDEN
      });
    }

    workspace.members.push({ memberId, role });

    await workspace.save();

    return workspace;
  },

  addChannelToWorkspace: () => {},

  fetchAllWorkspaceByMemberId: () => {}
};

export default workspaceRepository;
