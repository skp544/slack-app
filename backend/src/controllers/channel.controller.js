import { StatusCodes } from 'http-status-codes';

import { getChannelByIdService } from '../services/channel.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const getChannelById = async (req, res) => {
  const response = await getChannelByIdService(req.params.channelId, req.user);

  return res
    .status(StatusCodes.OK)
    .json(successResponse(response, 'channel fetched successfully'));
};
