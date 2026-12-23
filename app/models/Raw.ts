import mongoose, { Schema, Document } from 'mongoose';
import { dropStaleModel } from '../lib/staleModel';

export interface IRaw extends Document {
  content: string;
  pinned: boolean;
  tags: string[]; // Array of strings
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

const RawSchema: Schema = new Schema(
  {
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
    },
    pinned: {
      type: Boolean,
      default: false,
    },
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
  {
    timestamps: true,
  }
);

// Add compound index for sorting. This is the most critical fix.
RawSchema.index({ pinned: -1, createdAt: -1 });

// Add index on tags for faster regex search
RawSchema.index({ tags: 1 });

// The text index is correct for full-text search.
RawSchema.index({ content: 'text' });

dropStaleModel('Raw');

export default mongoose.models.Raw || mongoose.model<IRaw>('Raw', RawSchema);
