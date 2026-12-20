import channelRepository from '../repository/channel.repository.js';
import messageRepository from '../repository/message.repository.js';
import { unauthorizedError } from '../utils/errors/client-errors.js';
import { isUserMemberOfWorkspace } from './workspace.service.js';

export const getMessageService = async (messageParams, page, limit, userId) => {
  const channelDetails = await channelRepository.getChannelWithWorkspaceDetails(
    messageParams.channelId
  );

  const workspace = channelDetails.workspaceId;

  const isMember = isUserMemberOfWorkspace(workspace, userId);

  if (!isMember)
    throw unauthorizedError(
      'User is not a part of workspace',
      'User is not a member of workspace'
    );

  return await messageRepository.getPaginatedMessages(
    messageParams,
    page,
    limit
  );
};

export const createMessageService = async (message) => {
  return await messageRepository.create(message);
};
