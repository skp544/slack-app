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

  return successResponse({
    res,
    data: messages,
    message: 'Messages fetched successfully!'
  });
};
