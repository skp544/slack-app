import { Router } from 'express';

import { signIn, signUp } from '../../controllers/user.controller.js';
import {
  userSigninSchema,
  userSignupSchema
} from '../../validators/user.schema.js';
import { validate } from '../../validators/zod-validator.js';

const userRouter = Router();

userRouter.post('/signup', validate(userSignupSchema), signUp);

userRouter.post('/signin', validate(userSigninSchema), signIn);

export default userRouter;
