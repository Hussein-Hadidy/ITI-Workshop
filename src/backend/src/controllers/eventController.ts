import { Request, Response } from 'express';
import { EventService } from '../services/EventService';
import { requireAuth, requireAdmin } from '../services/auth';
import { handleError } from '../services/errors';

export const eventController = {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const admin = requireAdmin(req);
      const event = await EventService.createEvent(req.body, admin.userId);
      res.status(201).json(event);
    } catch (err) {
      handleError(res, err);
    }
  },

  async list(req: Request, res: Response): Promise<void> {
    try {
      const payload = requireAuth(req);
      const events = await EventService.getEvents(payload, req.query);
      res.status(200).json(events);
    } catch (err) {
      handleError(res, err);
    }
  },
};
