import { FilterQuery } from 'mongoose';
import { Event, EventDoc } from '../models/Event';
import { User, UserRole } from '../models/User';
import { TokenPayload, UserService } from './UserService';
import { HttpError, validate } from './errors';
import {
  CreateEventDTO,
  EventResponseDTO,
  createEventSchema,
  eventFilterSchema,
} from '../dtos/event.dto';

export const EventService = {
  validateEvent(body: unknown): CreateEventDTO {
    return validate(createEventSchema, body);
  },

  async createEvent(body: unknown, adminId: string): Promise<EventResponseDTO> {
    const dto = this.validateEvent(body);

    let invitedIds: string[];
    if (dto.allAvailableUsers) {
      const available = await UserService.getUsersWithAvailability(dto.date, dto.time);
      invitedIds = available.filter((u) => u.isAvailable).map((u) => u.userId);
    } else {
      invitedIds = dto.invitedUserIDs ?? [];
    }

    if (invitedIds.length === 0) {
      throw new HttpError(400, 'No users available to invite', {
        invitedUserIDs: 'No users available to invite',
      });
    }

    const users = await User.find({
      _id: { $in: invitedIds },
      role: UserRole.User,
    });
    if (users.length !== invitedIds.length) {
      throw new HttpError(400, 'One or more invited users are invalid', {
        invitedUserIDs: 'One or more invited users are invalid',
      });
    }

    const eventDate = new Date(`${dto.date}T00:00:00Z`);

    if (!dto.allAvailableUsers) {
      const busy = await Event.find({
        date: eventDate,
        time: dto.time,
        invitedUsers: { $in: invitedIds },
      });
      if (busy.length > 0) {
        throw new HttpError(409, 'One or more users are not available at this time', {
          invitedUserIDs: 'One or more users are not available at this time',
        });
      }
    }

    const event = await Event.create({
      description: dto.description,
      date: eventDate,
      time: dto.time,
      createdBy: adminId,
      invitedUsers: invitedIds,
    });

    return {
      eventId: event._id.toString(),
      description: event.description,
      date: dto.date,
      time: event.time,
      createdBy: adminId,
      invitedUsers: users.map((u) => ({
        userId: u._id.toString(),
        username: u.username,
        email: u.email,
      })),
    };
  },

  async getEvents(payload: TokenPayload, query: unknown): Promise<EventResponseDTO[]> {
    const filter = validate(eventFilterSchema, query);

    const q: FilterQuery<EventDoc> = {};
    if (payload.role === UserRole.User) {
      q.invitedUsers = payload.userId;
    } else if (filter.users && filter.users.length > 0) {
      q.invitedUsers = { $in: filter.users };
    }
    if (filter.date) q.date = new Date(`${filter.date}T00:00:00Z`);
    if (filter.time) q.time = filter.time;

    const events = await Event.find(q)
      .populate<{ invitedUsers: Array<{ _id: unknown; username: string; email: string }> }>(
        'invitedUsers',
        'username email'
      )
      .sort({ date: 1, time: 1 });

    return events.map((e) => ({
      eventId: e._id.toString(),
      description: e.description,
      date: e.date.toISOString().slice(0, 10),
      time: e.time,
      createdBy: e.createdBy.toString(),
      invitedUsers: e.invitedUsers.map((u) => ({
        userId: String(u._id),
        username: u.username,
        email: u.email,
      })),
    }));
  },
};
