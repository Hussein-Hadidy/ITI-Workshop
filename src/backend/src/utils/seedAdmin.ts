import { env } from '../config/env';
import { User, UserRole } from '../models/User';
import { UserService } from '../services/UserService';

export async function seedAdmin(): Promise<void> {
  const existing = await User.findOne({ role: UserRole.Admin });
  if (existing) {
    console.log(`Admin exists, skipping seed (username: ${existing.username})`);
    return;
  }

  const passwordHash = await UserService.hashPassword(env.admin.password);
  const admin = await User.create({
    username: env.admin.username,
    firstName: env.admin.firstName,
    lastName: env.admin.lastName,
    email: env.admin.email,
    password: passwordHash,
    role: UserRole.Admin,
  });
  console.log(`Seeded admin: ${admin.username}`);
}
