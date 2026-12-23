import mongoose, { Schema, Document } from 'mongoose';
import { dropStaleModel } from '../lib/staleModel';

export interface ITale extends Document {
  title: string;
  description: string;
  content: string;
  tags: string[];
  author?: string | null;
  authorId?: mongoose.Types.ObjectId | null;
  submissionId?: string | null;
  status: 'published' | 'draft';
  publishAt?: Date | null;
  deletedAt?: Date | null;
  deletedByAdmin?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TaleSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    content: { type: String, required: true },
    tags: {
      type: [String],
      default: [],
    },
    author: {
      type: String,
      trim: true,
      default: null,
      maxlength: 120,
    },
    // The account that owns the piece. Null on old pieces: only an admin may
    // manage those. `author` above stays the name readers see.
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    submissionId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
    publishAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    // Only on deleted pieces: true when an admin deleted it.
    deletedByAdmin: { type: Boolean },
  },
  { timestamps: true }
);

// Add an index on the 'createdAt' field
TaleSchema.index({ createdAt: -1 });

// Check if the model already exists to prevent overwriting during hot reloads
dropStaleModel('Tale');

export default mongoose.models.Tale || mongoose.model<ITale>('Tale', TaleSchema);