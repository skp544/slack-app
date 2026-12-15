import { StatusCodes } from 'http-status-codes';
import { v4 as uuid } from 'uuid';

import channelRepository from '../repository/channel.repository.js';
import userRepository from '../repository/user.repository.js';
import workspaceRepository from '../repository/workspace.repository.js';
import ClientError from '../utils/errors/client.error.js';

const notFoundError = (message) =>
  new ClientError({
    explanation: 'Invalid data sent from client',
    message,
    statusCode: StatusCodes.NOT_FOUND
  });

export const addMemberToWorkspaceService = async (
  workspaceId,
  memberId,
  role
) => {
  const workspace = await workspaceRepository.getById(workspaceId);

  if (!workspace) {
    throw notFoundError('Workspace not found');
  }

  const user = await userRepository.getById(memberId);

  if (!user) {
    throw notFoundError('User not found');
  }

  const updatedWorkspace = await workspaceRepository.addMemberToWorkspace(
    workspaceId,
    memberId,
    role
  );

  // null here means the member is already part of the workspace
  if (!updatedWorkspace) {
    throw new ClientError({
      explanation: 'Invalid data sent from client',
      message: 'User already exists in the workspace',
      statusCode: StatusCodes.FORBIDDEN
    });
  }

  return updatedWorkspace;
};

export const addChannelToWorkspaceService = async (
  workspaceId,
  channelName
) => {
  const workspace =
    await workspaceRepository.getWorkspaceDetailsById(workspaceId);

  if (!workspace) {
    throw notFoundError('Workspace not found');
  }

  const isChannelAlreadyPartOfWorkspace = workspace.channels.some(
    (channel) => channel.name === channelName
  );

  if (isChannelAlreadyPartOfWorkspace) {
    throw new ClientError({
      explanation: 'Invalid data sent from client',
      message: 'Channel already part of workspace',
      statusCode: StatusCodes.FORBIDDEN
    });
  }

  const channel = await channelRepository.create({ name: channelName });

  return await workspaceRepository.addChannelToWorkspace(
    workspaceId,
    channel._id
  );
};

export const createWorkspaceService = async (workspaceData) => {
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

  const workspace = await workspaceRepository.create({
    name: workspaceData.name,
    description: workspaceData.description,
    joinCode: uuid()
  });

  await addMemberToWorkspaceService(
    workspace._id,
    workspaceData.owner,
    'admin'
  );

  // Returned workspace includes the owner as admin and the general channel
  return await addChannelToWorkspaceService(workspace._id, 'general');
};
