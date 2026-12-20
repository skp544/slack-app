import channelRepository from '../repository/channel.repository.js';
import messageRepository from '../repository/message.repository.js';
import {
  forbiddenError,
  notFoundError
} from '../utils/errors/client-errors.js';
import { isUserMemberOfWorkspace } from './workspace.service.js';

export const getChannelByIdService = async (channelId, userId) => {
  try {
    const channel =
      await channelRepository.getChannelWithWorkspaceDetails(channelId);

    if (!channel || !channel.workspaceId) {
      throw notFoundError('channel not found');
    }

    const isMember = isUserMemberOfWorkspace(channel?.workspaceId, userId);

    if (!isMember)
      throw forbiddenError('You are not authorized to view this channel');

    const messages = await messageRepository.getPaginatedMessages(
      {
        channelId
      },
      1,
      20
    );

    return { ...channel.toObject(), messages };
  } catch (err) {
    console.log('channel service err', err);
    throw err;
  }
};
