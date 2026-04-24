import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const commentSchema = new Schema(
  {
    text: { type: String, required: true, trim: true },
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export type CommentDoc = HydratedDocument<InferSchemaType<typeof commentSchema>>;

export const Comment = model('Comment', commentSchema);
