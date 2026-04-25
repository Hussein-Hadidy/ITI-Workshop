import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

export enum UserRole { Admin = 'Admin', User = 'User' }

const userSchema = new Schema(
  {
    username: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: [UserRole.Admin, UserRole.User],
      default: UserRole.User,
      required: true,
    },
  },
  { timestamps: true } // i added this to add createdAt and updatedAt fields
);

export type UserDoc = HydratedDocument<InferSchemaType<typeof userSchema>>; // this is used for typescript to know the type of the document returned by mongoose

export const User = model('User', userSchema);
