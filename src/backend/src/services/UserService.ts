import bcrypt from 'bcryptjs';
import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { User, UserDoc, UserRole } from '../models/User';
import { Event } from '../models/Event';
import {
  AuthResponseDTO,
  LoginDTO,
  RegisterUserDTO,
  loginSchema,
  registerSchema,
} from '../dtos/auth.dto';
import { UserResponseDTO, UserWithAvailabilityDTO } from '../dtos/user.dto';
import { HttpError, validate } from './errors';

const BCRYPT_ROUNDS = 10;

export interface TokenPayload extends JwtPayload {
  userId: string;
  username: string;
  role: UserRole;
}

export const UserService = {
  validateRegistration(body: unknown): RegisterUserDTO {
    return validate(registerSchema, body);
  },

  validateLogin(body: unknown): LoginDTO {
    return validate(loginSchema, body);
  },

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  },

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  },

  async checkEmailExists(email: string): Promise<boolean> {
    return (await User.exists({ email: email.toLowerCase() })) !== null;
  },

  generateToken(user: UserDoc): string {
    const payload: TokenPayload = {
      userId: user._id.toString(),
      username: user.username,
      role: user.role,
    };
    const options: SignOptions = {
      expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
    };
    return jwt.sign(payload, env.jwtSecret, options);
  },

  validateToken(token: string): TokenPayload {
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      if (typeof payload === 'string') {
        throw new HttpError(401, 'Invalid token');
      }
      return payload as TokenPayload;
    } catch (err) {
      if (err instanceof HttpError) throw err;
      throw new HttpError(401, 'Invalid or expired token');
    }
  },

  async register(body: unknown): Promise<AuthResponseDTO> {
    const dto = this.validateRegistration(body);

    if (await this.checkEmailExists(dto.email)) {
      throw new HttpError(409, 'This email is already registered', {
        email: 'This email is already registered',
      });
    }

    const user = await User.create({
      username: dto.username,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      password: await this.hashPassword(dto.password),
      role: UserRole.User,
    });

    return {
      userId: user._id.toString(),
      email: user.email,
      token: this.generateToken(user),
    };
  },

  async login(body: unknown): Promise<AuthResponseDTO> {
    const dto = this.validateLogin(body);

    const candidates = await User.find({ username: dto.username });
    for (const user of candidates) {
      if (await this.comparePassword(dto.password, user.password)) {
        return {
          userId: user._id.toString(),
          email: user.email,
          token: this.generateToken(user),
        };
      }
    }
    throw new HttpError(401, 'Please enter a valid Credentials');
  },

  async logout(userId: string): Promise<void> {
    console.log(`User logged out: ${userId}`);
  },

  async getAllUsers(): Promise<UserResponseDTO[]> {
    const users = await User.find({ role: UserRole.User }).select('-password');
    return users.map((u) => ({
      userId: u._id.toString(),
      username: u.username,
      email: u.email,
    }));
  },

  async getAllUsersbyIds(userIds: string[]): Promise<UserDoc[]> {
    return User.find({ _id: { $in: userIds } }).select('-password');
  },

  async getUsersWithAvailability(
    date: string,
    time: string
  ): Promise<UserWithAvailabilityDTO[]> {
    const users = await User.find({ role: UserRole.User }).select('-password');
    const busyEvents = await Event.find({
      date: new Date(`${date}T00:00:00Z`),
      time,
    });
    const busyIds = new Set<string>();
    for (const e of busyEvents) {
      for (const id of e.invitedUsers) {
        busyIds.add(id.toString());
      }
    }
    return users.map((u) => ({
      userId: u._id.toString(),
      username: u.username,
      email: u.email,
      isAvailable: !busyIds.has(u._id.toString()),
    }));
  },
};
