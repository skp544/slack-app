import { StatusCodes } from 'http-status-codes';

import {
  addChannelToWorkspaceAsAdminService,
  addMemberToWorkspaceAsAdminService,
  createWorkspaceService,
  deleteWorkspaceService,
  getWorkspaceByJoinCodeService,
  getWorkspaceService,
  getWorkspaceUserIsMemberOfService,
  updateWorkspaceService
} from '../services/workspace.service.js';
import {
  customErrorResponse,
  internalServerErrorResponse,
  successResponse
} from '../utils/common/response-object.js';

export const createWorkspace = async (req, res) => {
  try {
    const response = await createWorkspaceService({
      ...req.body,
      owner: req.user
    });

    return res
      .status(StatusCodes.CREATED)
      .json(successResponse(response, 'workspace created successfully'));
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const getWorkspaceUserIsMemberOf = async (req, res) => {
  try {
    const response = await getWorkspaceUserIsMemberOfService(req.user);

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'Workspace fetched successfully!'));
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const deleteWorkspace = async (req, res) => {
  try {
    const response = await deleteWorkspaceService(
      req.params.workspaceId,
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'Workspace deleted successfully'));
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const getWorkspace = async (req, res) => {
  try {
    const response = await getWorkspaceService(
      req.params.workspaceId,
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'Workspace fetched successfully'));
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const getWorkspaceByJoinCode = async (req, res) => {
  try {
    const response = await getWorkspaceByJoinCodeService(
      req.params.joinCode,
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'Workspace fetched successfully'));
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const updateWorkspace = async (req, res) => {
  try {
    // Only these fields are editable; members, joinCode and channels are not
    const { name, description } = req.body;

    const response = await updateWorkspaceService(
      req.params.workspaceId,
      { name, description },
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(successResponse(response, 'Workspace updated successfully'));
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const addMemberToWorkspace = async (req, res) => {
  try {
    const response = await addMemberToWorkspaceAsAdminService(
      req.params.workspaceId,
      req.body.memberId,
      req.body.role ?? 'member',
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(
        successResponse(response, 'Member added to workspace successfully')
      );
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};

export const addChannelToWorkspace = async (req, res) => {
  try {
    const response = await addChannelToWorkspaceAsAdminService(
      req.params.workspaceId,
      req.body.channelName,
      req.user
    );

    return res
      .status(StatusCodes.OK)
      .json(
        successResponse(response, 'Channel added to workspace successfully')
      );
  } catch (err) {
    console.log('Error in workspace controller: ', err);

    if (err.statusCode) {
      return res.status(err.statusCode).json(customErrorResponse(err));
    }

    return res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(internalServerErrorResponse(err));
  }
};
