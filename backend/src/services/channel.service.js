import { StatusCodes } from 'http-status-codes';

import channelRepository from '../repository/channel.repository.js';
import ClientError from '../utils/errors/client.error.js';

const notFoundError = (message) =>
  new ClientError({
    explanation: 'Invalid data sent from client',
    message,
    statusCode: StatusCodes.NOT_FOUND
  });

export const getChannelByIdService = async (channelId) => {
  try {
    const channel = await channelRepository.getById(channelId);

    if (!channel) {
      throw notFoundError('channel not found');
    }

    return channel;
  } catch (err) {
    console.log('channel service err', err);
    throw err;
  }
};
