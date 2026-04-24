import { z } from 'zod';

export const addCommentSchema = z.object({
  eventId: z
    .string({ required_error: 'eventId is required' })
    .min(1, 'eventId is required'),
  userId: z
    .string({ required_error: 'userId is required' })
    .min(1, 'userId is required'),
  text: z
    .string({ required_error: 'text is required' })
    .trim()
    .min(1, 'text is required'),
});

export type AddCommentDTO = z.infer<typeof addCommentSchema>;

export const commentsQuerySchema = z.object({
  eventId: z
    .string({ required_error: 'eventId is required' })
    .min(1, 'eventId is required'),
});

export interface CommentResponseDTO {
  commentId: string;
  text: string;
  eventId: string;
  createdBy: string;
}
