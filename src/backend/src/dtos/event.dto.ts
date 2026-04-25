import { z } from 'zod';
import { UserResponseDTO } from './user.dto';

export const createEventSchema = z.object({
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

export interface EventResponseDTO {
  eventId: string;
  description: string;
  date: string;
  time: string;
  createdBy: string;
  invitedUsers: UserResponseDTO[];
}
