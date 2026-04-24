import { Request, Response } from 'express';
import { CommentService } from '../services/CommentService';
import { requireAuth } from '../services/auth';
import { handleError } from '../services/errors';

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
};
