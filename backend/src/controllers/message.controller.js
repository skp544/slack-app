import { StatusCodes } from 'http-status-codes';

import { getMessageService } from '../services/message.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const getMessages = async (req, res) => {
  const channelId = req.params.channelId;

  const messages = await getMessageService(
    {
      channelId: channelId
      // workspaceId: req.query.workspaceId
    },
    req.query.page || 1,
    req.query.limit || 20,
    req.user
  );

  return res
    .status(StatusCodes.OK)
    .json(successResponse(messages, 'Messages fetched successfully!'));
};
