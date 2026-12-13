import { z } from 'zod';

export const userSignupSchema = z.object({
  email: z.email(),
  username: z.string().min(3, 'Username must be atleast 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const userSigninSchema = z.object({
  email: z.email(),
  password: z.string().min(6, 'Password must be at least 6 characters')
});
