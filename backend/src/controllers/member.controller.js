import { StatusCodes } from 'http-status-codes';

import { isMemberPartOfWorkspaceService } from '../services/member.service.js';
import {
  customErrorResponse,
  internalServerErrorResponse,
  successResponse
} from '../utils/common/response-object.js';

export const isMemberPartOfWorkspace = async (req, res) => {
  try {
    const response = await isMemberPartOfWorkspaceService(
      req.params.workspaceId,
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'fetched successfully'));
  } catch (err) {
    console.log('Error in member controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
