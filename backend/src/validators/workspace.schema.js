import { z } from 'zod';

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .min(3, 'Name should be atleast 3')
    .max(50, 'Name should not be greater than 50'),
  description: z.string().optional()
});

export const updateWorkspaceSchema = z
  .object({
    name: z
      .string()
      .min(3, 'Name should be atleast 3')
      .max(50, 'Name should not be greater than 50')
      .optional(),
    description: z.string().optional()
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: 'Provide a name or description to update'
  });

export const addMemberToWorkspaceSchema = z.object({
  memberId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid member id'),
  role: z.enum(['admin', 'member']).default('member')
});

export const addChannelToWorkspaceSchema = z.object({
  channelName: z
    .string()
    .trim()
    .min(1, 'Channel name is required')
    .max(50, 'Channel name should not be greater than 50')
});
