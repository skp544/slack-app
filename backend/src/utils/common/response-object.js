import { StatusCodes } from 'http-status-codes';

export const errorResponse = ({
  res,
  message = 'Internal Server Error',
  statusCode = StatusCodes.INTERNAL_SERVER_ERROR,
  // Falls back to the message so a 4xx never reports "Internal Server Error"
  explanation = message
}) => {
  return res.status(statusCode).json({
    success: false,
    message,
    explanation,
    data: {}
  });
};

export const successResponse = ({
  res,
  message = 'Success',
  data,
  statusCode = StatusCodes.OK
}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};
