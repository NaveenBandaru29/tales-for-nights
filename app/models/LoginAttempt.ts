import mongoose, { Schema, Document } from 'mongoose';
import { dropStaleModel } from '../lib/staleModel';

export interface ILoginAttempt extends Document {
  key: string;
  count: number;
  expiresAt: Date;
}

const LoginAttemptSchema: Schema = new Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  count: {
    type: Number,
    required: true,
    default: 0,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
});

// MongoDB removes a row when its window closes, so the table stays small.
LoginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

dropStaleModel('LoginAttempt');

export default mongoose.models.LoginAttempt ||
  mongoose.model<ILoginAttempt>('LoginAttempt', LoginAttemptSchema);
