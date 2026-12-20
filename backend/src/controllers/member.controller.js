import { StatusCodes } from 'http-status-codes';

import { isMemberPartOfWorkspaceService } from '../services/member.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const isMemberPartOfWorkspace = async (req, res) => {
  const response = await isMemberPartOfWorkspaceService(
    req.params.workspaceId,
    req.user
  );

  return res
    .status(StatusCodes.OK)
    .json(successResponse(response, 'fetched successfully'));
};
