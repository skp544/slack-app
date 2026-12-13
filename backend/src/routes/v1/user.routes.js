import { Router } from 'express';

import { signUp } from '../../controllers/user.controller.js';
import { userSignupSchema } from '../../validators/user.schema.js';
import { validate } from '../../validators/zod-validator.js';

const userRouter = Router();

userRouter.post('/signup', validate(userSignupSchema), signUp);

export default userRouter;
