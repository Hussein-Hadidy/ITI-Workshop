import { z } from 'zod';

export interface UserResponseDTO {
  userId: string;
  username: string;
  email: string;
}

export interface UserWithAvailabilityDTO {
  userId: string;
  username: string;
  email: string;
  isAvailable: boolean;
}

export const availabilityQuerySchema = z.object({
  date: z
    .string({ required_error: 'date is required' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  time: z
    .string({ required_error: 'time is required' })
    .regex(/^\d{2}:\d{2}$/, 'time must be HH:MM'),
});

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;
