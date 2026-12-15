import { StatusCodes } from 'http-status-codes';
import { v4 as uuid } from 'uuid';

import workspaceRepository from '../repository/workspace.repository.js';
import ClientError from '../utils/errors/client.error.js';

export const createWorkspaceService = async (workspaceData) => {
  const joinCode = uuid();

  const workspaceNameExists = await workspaceRepository.getWorkspaceByName(
    workspaceData.name
  );

  if (workspaceNameExists) {
    throw new ClientError({
      explanation: 'Invalid data sent from client',
      message:
        'Workspace with this name already presents choose different name',
      statusCode: StatusCodes.FORBIDDEN
    });
  }

  const response = await workspaceRepository.create({
    name: workspaceData.name,
    description: workspaceData.description,
    joinCode
  });

  await workspaceRepository.addMemberToWorkspace(
    response._id,
    workspaceData.owner,
    'admin'
  );

  await workspaceRepository.addChannelToWorkspace(response._id, 'general');

  return response;
};
