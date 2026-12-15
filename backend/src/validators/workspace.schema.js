import { z } from 'zod';

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .min(3, 'Name should be atleast 3')
    .max(50, 'Name should not be greater than 50'),
  description: z.string().optional()
});
