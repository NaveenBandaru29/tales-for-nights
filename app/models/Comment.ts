import mongoose, { Schema } from 'mongoose';
import { dropStaleModel } from '../lib/staleModel';
import { PIECE_KINDS, type PieceKind } from '../types';

export interface IComment {
  _id: mongoose.Types.ObjectId;
  kind: PieceKind;
  pieceId: mongoose.Types.ObjectId;
  authorId: mongoose.Types.ObjectId;
  /** Plain text. It is never read as HTML. */
  text: string;
  /** The main comment this reply sits under. Null on a main comment. */
  parentId: mongoose.Types.ObjectId | null;
  /** The reply that this one answers. Null when it answers the main comment. */
  replyToId: mongoose.Types.ObjectId | null;
  /** Set on the comment that stays at the top of its piece. The latest one counts. */
  pinnedAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    kind: { type: String, enum: PIECE_KINDS, required: true },
    pieceId: { type: Schema.Types.ObjectId, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    parentId: { type: Schema.Types.ObjectId, default: null },
    replyToId: { type: Schema.Types.ObjectId, default: null },
    pinnedAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// The main comments of a piece, and the count of all.
CommentSchema.index({ pieceId: 1, kind: 1, parentId: 1, _id: -1 });
// The replies of a comment.
CommentSchema.index({ parentId: 1, _id: 1 });
// What one member wrote, to find the answers to it.
CommentSchema.index({ authorId: 1 });

dropStaleModel('Comment');

export default (mongoose.models.Comment as mongoose.Model<IComment>) ||
  mongoose.model<IComment>('Comment', CommentSchema);
