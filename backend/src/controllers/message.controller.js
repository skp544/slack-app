import { StatusCodes } from 'http-status-codes';

import { getMessageService } from '../services/message.service.js';
import {
  customErrorResponse,
  internalServerErrorResponse,
  successResponse
} from '../utils/common/response-object.js';

export const getMessages = async (req, res) => {
  try {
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
      .status(200)
      .json(successResponse(messages, 'Messages fetched successfully!'));
  } catch (err) {
    console.log('message controller error: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
