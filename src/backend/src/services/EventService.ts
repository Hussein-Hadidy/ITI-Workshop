import { Event } from '../models/Event';
import { User, UserRole } from '../models/User';
import { UserService } from './UserService';
import { HttpError, validate } from './errors';
import {
  CreateEventDTO,
  EventResponseDTO,
  createEventSchema,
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

    const eventDate = new Date(`${dto.date}T00:00:00`);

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
};
