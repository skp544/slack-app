import { getChannelByIdService } from '../services/channel.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const getChannelById = async (req, res) => {
  const response = await getChannelByIdService(req.params.channelId, req.user);

  return successResponse({
    res,
    data: response,
    message: 'channel fetched successfully'
  });
};
