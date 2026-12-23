import mongoose, { Schema, Document } from 'mongoose';

export interface ICharm extends Document {
    content: string;
    pinned: boolean;
    tags: string[]; // Array of strings
    author?: string | null;
    submissionId?: string | null;
    status: 'published' | 'draft';
    publishAt?: Date | null;
    deletedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const CharmSchema: Schema = new Schema(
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
        }
    },
    {
        timestamps: true,
    }
);

// Add a compound index for sorting on `pinned` and `createdAt`
CharmSchema.index({ pinned: -1, createdAt: -1 });

// To optimize for search, you can add a compound text index
CharmSchema.index({ content: 'text', tags: 'text' });

export default mongoose.models.Charm || mongoose.model<ICharm>('Charm', CharmSchema);
