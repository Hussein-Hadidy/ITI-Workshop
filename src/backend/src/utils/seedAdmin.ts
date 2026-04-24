import { env } from '../config/env';
import { User, UserRole } from '../models/User';
import { UserService } from '../services/UserService';

export async function seedAdmin(): Promise<void> {
  const passwordHash = await UserService.hashPassword(env.admin.password);
  const admin = await User.findOneAndUpdate(
    { role: UserRole.Admin },
    {
      username: env.admin.username,
      firstName: env.admin.firstName,
      lastName: env.admin.lastName,
      email: env.admin.email,
      password: passwordHash,
      role: UserRole.Admin,
    },
    { upsert: true, new: true }
  );
  console.log(`Admin synced from .env: ${admin.username}`);
}
