import { Request, Response } from 'express';
import { CommentService } from '../services/CommentService';
import { requireAuth } from '../services/auth';
import { handleError, validate } from '../services/errors';
import { commentsQuerySchema } from '../dtos/comment.dto';

export const commentController = {
  async add(req: Request, res: Response): Promise<void> {
    try {
      const payload = requireAuth(req);
      const result = await CommentService.addComment(req.body, payload);
      res.status(201).json(result);
    } catch (err) {
      handleError(res, err);
    }
  },

  async list(req: Request, res: Response): Promise<void> {
    try {
      const payload = requireAuth(req);
      const { eventId } = validate(commentsQuerySchema, req.query);
      const result = await CommentService.getCommentsByEvent(eventId, payload);
      res.status(200).json(result);
    } catch (err) {
      handleError(res, err);
    }
  },
};
