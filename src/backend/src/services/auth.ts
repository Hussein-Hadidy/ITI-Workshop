import { Request } from 'express';
import { UserService, TokenPayload } from './UserService';
import { HttpError } from './errors';
import { UserRole } from '../models/User';

export function requireAuth(req: Request): TokenPayload {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new HttpError(401, 'Missing or malformed Authorization header');
  }
  return UserService.validateToken(token);
}

export function requireAdmin(req: Request): TokenPayload {
  const payload = requireAuth(req);
  if (payload.role !== UserRole.Admin) {
    throw new HttpError(403, 'Admin access required');
  }
  return payload;
}
