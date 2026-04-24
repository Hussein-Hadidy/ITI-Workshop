import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const eventSchema = new Schema(
  {
    description: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    invitedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export type EventDoc = HydratedDocument<InferSchemaType<typeof eventSchema>>;

export const Event = model('Event', eventSchema);
