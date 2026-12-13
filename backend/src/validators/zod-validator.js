import { StatusCodes } from 'http-status-codes';

import { customErrorResponse } from '../utils/common/response-object.js';

export const validate = (schema) => {
  return async (req, res, next) => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (err) {
      if (!err.issues) {
        return next(err);
      }

      const explanation = err.issues.map(
        (issue) => `${issue.path.join('.')}: ${issue.message}`
      );

      res
        .status(StatusCodes.BAD_REQUEST)
        .json(
          customErrorResponse({ message: 'Validation error', explanation })
        );
    }
  };
};
