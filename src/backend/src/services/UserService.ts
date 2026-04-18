import bcrypt from 'bcryptjs';
import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { User, UserDoc, UserRole } from '../models/User';
import {
  AuthResponseDTO,
  LoginDTO,
  RegisterUserDTO,
  UserWithAvailabilityDTO,
  loginSchema,
  registerSchema,
} from '../dtos/auth.dto';
import { HttpError } from './errors';

const BCRYPT_ROUNDS = 10;

function toFieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join('.') || '_';
    if (!out[field]) out[field] = issue.message;
  }
  return out;
}

export interface TokenPayload extends JwtPayload {
  userId: string;
  username: string;
  role: UserRole;
}

export const UserService = {
  // ---------- Validation ----------

  validateRegistration(body: unknown): RegisterUserDTO {
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      throw new HttpError(400, 'Validation failed', toFieldErrors(result.error));
    }
    return result.data;
  },

  validateLogin(body: unknown): LoginDTO {
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      throw new HttpError(400, 'Validation failed', toFieldErrors(result.error));
    }
    return result.data;
  },

  // ---------- Password helpers ----------

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  },

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  },

  // ---------- Existence checks ----------

  async checkEmailExists(email: string): Promise<boolean> {
    return (await User.exists({ email: email.toLowerCase() })) !== null;
  },

  // ---------- JWT ----------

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

  // ---------- Auth flows ----------

  async register(body: unknown): Promise<AuthResponseDTO> {
    const dto = this.validateRegistration(body);

    if (await this.checkEmailExists(dto.email)) {
      throw new HttpError(409, 'This email is already registered', {
        email: 'This email is already registered',
      });
    }

    const passwordHash = await this.hashPassword(dto.password);
    const user = await User.create({
      username: dto.username,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      password: passwordHash,
      role: UserRole.User,
    });

    return this.toAuthResponse(user);
  },

  async login(body: unknown): Promise<AuthResponseDTO> {
    const dto = this.validateLogin(body);

    // Username is not unique per the SRS, so multiple users can share one.
    // Accept the user whose username AND password both match.
    const candidates = await User.find({ username: dto.username });
    for (const user of candidates) {
      if (await this.comparePassword(dto.password, user.password)) {
        return this.toAuthResponse(user);
      }
    }
    throw new HttpError(401, 'Please enter a valid Credentials');
  },

  // Stateless JWT: the server has no session to kill. Real server-side revocation
  // requires a token blacklist (e.g., Redis set of `jti`s). For now this is a no-op
  // — the client is expected to drop the token.
  async logout(userId: string): Promise<void> {
    console.log(`User logged out: ${userId}`);
  },

  // ---------- User queries ----------

  async getAllUsers(): Promise<UserDoc[]> {
    return User.find().select('-password');
  },

  async getAllUsersbyIds(userIds: string[]): Promise<UserDoc[]> {
    return User.find({ _id: { $in: userIds } }).select('-password');
  },

  // STUB — availability depends on the Events collection, which is built in Phase 2.
  // Until Events exist, every standard user is reported as available. Rewire this
  // once `getEventsForUserAt(date, time)` lands in EventService.
  async getUsersWithAvailability(
    _date: string,
    _time: string
  ): Promise<UserWithAvailabilityDTO[]> {
    const users = await User.find({ role: UserRole.User }).select(
      '-password'
    );
    return users.map((u) => ({
      userId: u._id.toString(),
      username: u.username,
      email: u.email,
      isAvailable: true,
    }));
  },

  // ---------- Private ----------

  toAuthResponse(user: UserDoc): AuthResponseDTO {
    return {
      userId: user._id.toString(),
      email: user.email,
      token: this.generateToken(user),
    };
  },
};
