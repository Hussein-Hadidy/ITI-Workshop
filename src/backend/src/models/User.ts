import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

export const UserRole = {
  Admin: 'Admin',
  User: 'User',
} as const;
export type UserRole = typeof UserRole[keyof typeof UserRole];

const userSchema = new Schema(
  {
    username: { type: String, required: true, trim: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: [UserRole.Admin, UserRole.User],
      default: UserRole.User,
      required: true,
    },
  },
  { timestamps: true }
);

export type UserDoc = HydratedDocument<InferSchemaType<typeof userSchema>>;

export const User = model('User', userSchema);
