import { StatusCodes } from 'http-status-codes';

import { addEmailToMailQueue } from '../producers/mail-queue-producer.js';
import channelRepository from '../repository/channel.repository.js';
import userRepository from '../repository/user.repository.js';
import workspaceRepository from '../repository/workspace.repository.js';
import { generateJoinCode } from '../utils/common/join-code.js';
import { workspaceJoinMail } from '../utils/common/mail-object.js';
import ClientError from '../utils/errors/client.error.js';

const notFoundError = (message) =>
  new ClientError({
    explanation: 'Invalid data sent from client',
    message,
    statusCode: StatusCodes.NOT_FOUND
  });

const isUserAdminOfWorkspace = (workspace, userId) =>
  workspace.members.find(
    (member) =>
      member.memberId.toString() === userId.toString() &&
      member.role === 'admin'
  );

export const isUserMemberOfWorkspace = (workspace, userId) =>
  workspace.members.find(
    (member) => member.memberId.toString() === userId.toString()
  );

const userAlreadyInWorkspaceError = () =>
  new ClientError({
    explanation: 'Invalid data sent from client',
    message: 'User already exists in the workspace',
    statusCode: StatusCodes.FORBIDDEN
  });

const assertUserIsWorkspaceAdmin = async (workspaceId, userId, message) => {
  const workspace = await workspaceRepository.getById(workspaceId);

  if (!workspace) throw notFoundError('Workspace not found');

  if (!isUserAdminOfWorkspace(workspace, userId)) {
    throw new ClientError({
      explanation: 'Invalid data sent from client',
      message,
      statusCode: StatusCodes.FORBIDDEN
    });
  }
};

const workspaceNameTakenError = () =>
  new ClientError({
    explanation: 'Invalid data sent from client',
    message: 'Workspace with this name already presents choose different name',
    statusCode: StatusCodes.FORBIDDEN
  });

// Join codes are random, so two workspaces can occasionally get the same one.
// The unique index rejects the second, and we retry with a new code.
const createWorkspaceWithJoinCode = async (data, attempts = 5) => {
  try {
    return await workspaceRepository.create({
      ...data,
      joinCode: generateJoinCode()
    });
  } catch (err) {
    // Mongoose may wrap the duplicate key error, leaving the details on cause
    const dupError = err.cause ?? err;

    if (dupError.code === 11000) {
      if (dupError.keyPattern?.name) {
        throw workspaceNameTakenError();
      }

      if (dupError.keyPattern?.joinCode && attempts > 1) {
        return createWorkspaceWithJoinCode(data, attempts - 1);
      }
    }

    throw err;
  }
};

export const createWorkspaceService = async (workspaceData) => {
  const workspaceNameExists = await workspaceRepository.getWorkspaceByName(
    workspaceData.name
  );

  if (workspaceNameExists) {
    throw workspaceNameTakenError();
  }

  const workspace = await createWorkspaceWithJoinCode({
    name: workspaceData.name,
    description: workspaceData.description
  });

  await addMemberToWorkspaceService(
    workspace._id,
    workspaceData.owner,
    'admin'
  );

  // Returned workspace includes the owner as admin and the general channel
  return await addChannelToWorkspaceService(workspace._id, 'general');
};

export const getWorkspaceUserIsMemberOfService = async (userId) => {
  try {
    const response =
      await workspaceRepository.fetchAllWorkspaceByMemberId(userId);

    return response;
  } catch (err) {
    console.log('Get workspace user is number of the service error', err);

    throw err;
  }
};

export const deleteWorkspaceService = async (workspaceId, userId) => {
  try {
    const workspace = await workspaceRepository.getById(workspaceId);

    if (!workspace) throw notFoundError('Workspace not found');

    // memberId is an ObjectId while userId is a string, so compare as strings
    const isAllowed = isUserAdminOfWorkspace(workspace, userId);

    if (!isAllowed)
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'You are not authorized to delete this workspace',
        statusCode: StatusCodes.FORBIDDEN
      });

    await channelRepository.deleteManyChannels(workspace.channels);

    return await workspaceRepository.delete(workspaceId);
  } catch (err) {
    console.log('delete workspace  service error', err);

    throw err;
  }
};

export const getWorkspaceService = async (workspaceId, userId) => {
  try {
    const workspace = await workspaceRepository.getById(workspaceId);

    if (!workspace) throw notFoundError('Workspace not found');

    // memberId is an ObjectId while userId is a string, so compare as strings
    const isAllowed = isUserMemberOfWorkspace(workspace, userId);

    if (!isAllowed)
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'You are not authorized to view this workspace',
        statusCode: StatusCodes.FORBIDDEN
      });

    return workspace;
  } catch (err) {
    console.log('get workspace  service error', err);

    throw err;
  }
};

export const getWorkspaceByJoinCodeService = async (joinCode, userId) => {
  try {
    const workspace =
      await workspaceRepository.getWorkspaceByJoinCode(joinCode);

    if (!workspace) throw notFoundError('Workspace not found');

    const isMember = isUserMemberOfWorkspace(workspace, userId);

    if (!isMember)
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'You are not authorized to view this workspace',
        statusCode: StatusCodes.FORBIDDEN
      });

    return workspace;
  } catch (err) {
    console.log('get workspace joincode   service error', err);

    throw err;
  }
};

export const updateWorkspaceService = async (
  workspaceId,
  workspaceData,
  userId
) => {
  try {
    const workspace = await workspaceRepository.getById(workspaceId);

    if (!workspace) throw notFoundError('Workspace not found');

    const isAllowed = isUserAdminOfWorkspace(workspace, userId);

    if (!isAllowed)
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'You are not authorized to update the workspace',
        statusCode: StatusCodes.FORBIDDEN
      });

    const updatedWorkspace = await workspaceRepository.update(
      workspaceId,
      workspaceData
    );

    return updatedWorkspace;
  } catch (err) {
    console.log('update workspace    service error', err);

    // Renaming to a name another workspace already uses
    if (err.code === 11000 && err.keyPattern?.name) {
      throw workspaceNameTakenError();
    }

    throw err;
  }
};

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

  if (isUserMemberOfWorkspace(workspace, memberId)) {
    throw userAlreadyInWorkspaceError();
  }

  const updatedWorkspace = await workspaceRepository.addMemberToWorkspace(
    workspaceId,
    memberId,
    role
  );

  // The repository filters out existing members atomically, so null here
  // means a concurrent request added this member after the check above.
  if (!updatedWorkspace) {
    throw userAlreadyInWorkspaceError();
  }

  addEmailToMailQueue({ ...workspaceJoinMail(workspace.name), to: user.email });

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

  const channel = await channelRepository.create({
    name: channelName,
    workspaceId
  });

  return await workspaceRepository.addChannelToWorkspace(
    workspaceId,
    channel._id
  );
};

// Same as addMemberToWorkspaceService, but only a workspace admin may call it.
// The unchecked version stays for internal use, e.g. making the owner an admin.
export const addMemberToWorkspaceAsAdminService = async (
  workspaceId,
  memberId,
  role,
  requesterId
) => {
  await assertUserIsWorkspaceAdmin(
    workspaceId,
    requesterId,
    'You are not authorized to add members to this workspace'
  );

  return await addMemberToWorkspaceService(workspaceId, memberId, role);
};

export const addChannelToWorkspaceAsAdminService = async (
  workspaceId,
  channelName,
  requesterId
) => {
  await assertUserIsWorkspaceAdmin(
    workspaceId,
    requesterId,
    'You are not authorized to add channels to this workspace'
  );

  return await addChannelToWorkspaceService(workspaceId, channelName);
};
