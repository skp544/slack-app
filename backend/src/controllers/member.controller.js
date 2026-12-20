import { isMemberPartOfWorkspaceService } from '../services/member.service.js';
import { successResponse } from '../utils/common/response-object.js';

export const isMemberPartOfWorkspace = async (req, res) => {
  const response = await isMemberPartOfWorkspaceService(
    req.params.workspaceId,
    req.user
  );

  return successResponse({
    res,
    data: response,
    message: 'fetched successfully'
  });
};
