import { Types } from 'mongoose';
import { Comment } from '../models/Comment';
import { Event } from '../models/Event';
import { UserRole } from '../models/User';
import { TokenPayload } from './UserService';
import { HttpError, validate } from './errors';
import {
  AddCommentDTO,
  CommentResponseDTO,
  addCommentSchema,
} from '../dtos/comment.dto';

export const CommentService = {
  validateTextNotEmpty(body: unknown): AddCommentDTO {
    return validate(addCommentSchema, body);
  },

  async ensureCanAccessEvent(eventId: string, payload: TokenPayload) {
    if (!Types.ObjectId.isValid(eventId)) {
      throw new HttpError(404, 'Event not found');
    }
    const event = await Event.findById(eventId);
    if (!event) {
      throw new HttpError(404, 'Event not found');
    }
    if (payload.role === UserRole.Admin) {
      return event;
    }
    const invited = event.invitedUsers.some(
      (id) => id.toString() === payload.userId
    );
    if (!invited) {
      throw new HttpError(403, 'You are not invited to this event');
    }
    return event;
  },

  async addComment(
    body: unknown,
    payload: TokenPayload
  ): Promise<CommentResponseDTO> {
    const dto = this.validateTextNotEmpty(body);
    await this.ensureCanAccessEvent(dto.eventId, payload);

    const comment = await Comment.create({
      text: dto.text,
      eventId: dto.eventId,
      createdBy: payload.userId,
    });

    return {
      commentId: comment._id.toString(),
      text: comment.text,
      eventId: comment.eventId.toString(),
      createdBy: payload.username,
    };
  },

  async getCommentsByEvent(
    eventId: string,
    payload: TokenPayload
  ): Promise<CommentResponseDTO[]> {
    await this.ensureCanAccessEvent(eventId, payload);

    const comments = await Comment.find({ eventId })
      .populate<{ createdBy: { _id: unknown; username: string } }>(
        'createdBy',
        'username'
      )
      .sort({ createdAt: 1 });

    return comments.map((c) => ({
      commentId: c._id.toString(),
      text: c.text,
      eventId: c.eventId.toString(),
      createdBy: c.createdBy.username,
    }));
  },
};
