import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { HttpError, handleError } from '../services/errors';

function extractBearerToken(req: Request): string {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new HttpError(401, 'Missing or malformed Authorization header');
  }
  return token;
}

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
      const token = extractBearerToken(req);
      const payload = UserService.validateToken(token);
      await UserService.logout(payload.userId);
      res.status(200).json({ message: 'Logged out' });
    } catch (err) {
      handleError(res, err);
    }
  },
};
