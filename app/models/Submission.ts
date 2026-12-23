import mongoose, { Schema, Document } from 'mongoose';
import { submissionLimits } from '../utils/submissionRules';
import { dropStaleModel } from '../lib/staleModel';

export type SubmissionKind = 'tale' | 'raw' | 'charm';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface ISubmission extends Document {
  kind: SubmissionKind;
  authorName: string;
  authorEmail: string;
  title?: string;
  description?: string;
  content: string;
  tags: string[];
  rightsAccepted: boolean;
  status: SubmissionStatus;
  reviewNote?: string | null;
  reviewedAt?: Date | null;
  publishedId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema: Schema = new Schema(
  {
    kind: {
      type: String,
      enum: ['tale', 'raw', 'charm'],
      required: true,
    },
    authorName: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: submissionLimits.authorName,
    },
    authorEmail: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: submissionLimits.authorEmail,
    },
    title: {
      type: String,
      trim: true,
      maxlength: submissionLimits.title,
    },
    description: {
      type: String,
      trim: true,
      maxlength: submissionLimits.description,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    rightsAccepted: {
      type: Boolean,
      required: [true, 'You must confirm the rights line'],
      validate: {
        validator: (value: boolean) => value === true,
        message: 'You must confirm the rights line',
      },
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewNote: {
      type: String,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    publishedId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Review queue reads: pending first, newest first
SubmissionSchema.index({ status: 1, createdAt: -1 });

// One-piece-a-day rule lookup by sender
SubmissionSchema.index({ authorEmail: 1, createdAt: -1 });

dropStaleModel('Submission');

export default mongoose.models.Submission ||
  mongoose.model<ISubmission>('Submission', SubmissionSchema);
