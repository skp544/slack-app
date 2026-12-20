// A failed parse throws a ZodError, which the global error middleware
// turns into a 400 with the list of issues
export const validate = (schema) => {
  return async (req, res, next) => {
    await schema.parseAsync(req.body);
    next();
  };
};
