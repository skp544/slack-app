import { StatusCodes } from 'http-status-codes';

import { getChannelByIdService } from '../services/channel.service.js';
import {
  customErrorResponse,
  internalServerErrorResponse,
  successResponse
} from '../utils/common/response-object.js';

export const getChannelById = async (req, res) => {
  try {
    const response = await getChannelByIdService(
      req.params.channelId,
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'channel fetched successfully'));
  } catch (err) {
    console.log('Error in channel controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
