import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { requireAdmin } from '../services/auth';
import { handleError, validate } from '../services/errors';
import { availabilityQuerySchema } from '../dtos/user.dto';

export const userController = {
  async list(req: Request, res: Response): Promise<void> {
    try {
      requireAdmin(req);
      const users = await UserService.getAllUsers();
      res.status(200).json(users);
    } catch (err) {
      handleError(res, err);
    }
  },

  async availability(req: Request, res: Response): Promise<void> {
    try {
      requireAdmin(req);
      const { date, time } = validate(availabilityQuerySchema, req.query);
      const result = await UserService.getUsersWithAvailability(date, time);
      res.status(200).json(result);
    } catch (err) {
      handleError(res, err);
    }
  },
};
