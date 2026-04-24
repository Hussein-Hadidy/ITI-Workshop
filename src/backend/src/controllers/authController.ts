import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { requireAuth } from '../services/auth';
import { handleError } from '../services/errors';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const result = await UserService.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      handleError(res, err);
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    try {
      const result = await UserService.login(req.body);
      res.status(200).json(result);
    } catch (err) {
      handleError(res, err);
    }
  },

  async logout(req: Request, res: Response): Promise<void> {
    try {
      const payload = requireAuth(req);
      await UserService.logout(payload.userId);
      res.status(200).json({ message: 'Logged out' });
    } catch (err) {
      handleError(res, err);
    }
  },
};
