import { z } from 'zod';
import { UserResponseDTO } from './user.dto';

export const createEventSchema = z
  .object({
    description: z
      .string({ required_error: 'description is required' })
      .trim()
      .min(1, 'description is required'),
    date: z
      .string({ required_error: 'date is required' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
    time: z
      .string({ required_error: 'time is required' })
      .regex(/^\d{2}:\d{2}$/, 'time must be HH:MM'),
    invitedUserIDs: z.array(z.string()).optional(),
    allAvailableUsers: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (!data.allAvailableUsers && (!data.invitedUserIDs || data.invitedUserIDs.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['invitedUserIDs'],
        message: 'invitedUserIDs must contain at least one user',
      });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const picked = new Date(`${data.date}T00:00:00`);
    if (picked < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['date'],
        message: 'date cannot be in the past',
      });
    }
  });

export type CreateEventDTO = z.infer<typeof createEventSchema>;

export const eventFilterSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD')
    .optional(),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'time must be HH:MM')
    .optional(),
  users: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').filter(Boolean) : undefined)),
});

export type EventFilterDTO = z.infer<typeof eventFilterSchema>;

export interface EventCommentDTO {
  text: string;
  username: string;
}

export interface EventResponseDTO {
  eventId: string;
  description: string;
  date: string;
  time: string;
  createdBy: string;
  invitedUsers: UserResponseDTO[];
  comments: EventCommentDTO[];
}
