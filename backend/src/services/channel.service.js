import { StatusCodes } from 'http-status-codes';

import channelRepository from '../repository/channel.repository.js';
import ClientError from '../utils/errors/client.error.js';
import { isUserMemberOfWorkspace } from './workspace.service.js';

const notFoundError = (message) =>
  new ClientError({
    explanation: 'Invalid data sent from client',
    message,
    statusCode: StatusCodes.NOT_FOUND
  });

export const getChannelByIdService = async (channelId, userId) => {
  try {
    const channel =
      await channelRepository.getChannelWithWorkspaceDetails(channelId);

    if (!channel || !channel.workspaceId) {
      throw notFoundError('channel not found');
    }

    const isMember = isUserMemberOfWorkspace(channel?.workspaceId, userId);

    if (!isMember)
      throw new ClientError({
        explanation: 'Invalid data sent from client',
        message: 'You are not authorized to view this channel',
        statusCode: StatusCodes.FORBIDDEN
      });

    return channel;
  } catch (err) {
    console.log('channel service err', err);
    throw err;
  }
};
