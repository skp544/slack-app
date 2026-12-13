import { Router } from 'express';

const userRouter = Router();

userRouter.get('/', (_req, res) => {
  return res.status(200).json({ message: 'users fetched' });
});

export default userRouter;
