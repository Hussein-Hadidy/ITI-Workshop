import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const eventSchema = new Schema(
  {
    description: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // reference to the User who created the event
    invitedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }], // array of references to Users who are invited to the event
  },
  { timestamps: true }
);

export type EventDoc = HydratedDocument<InferSchemaType<typeof eventSchema>>;

export const Event = model('Event', eventSchema);
