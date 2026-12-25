import mongoose, { Schema } from 'mongoose';
import { dropStaleModel } from '../lib/staleModel';
import { PIECE_KINDS, type PieceKind } from '../types';

export interface ILike {
  /** `kind:pieceId:liker`, so the database itself allows one like per person. */
  _id: string;
  kind: PieceKind;
  pieceId: mongoose.Types.ObjectId;
  /** `u:<account id>`, or `g:<hash of the guest's cookie>`. Never sent to readers. */
  liker: string;
  createdAt: Date;
}

const LikeSchema = new Schema<ILike>(
  {
    _id: { type: String, required: true },
    kind: { type: String, enum: PIECE_KINDS, required: true },
    pieceId: { type: Schema.Types.ObjectId, required: true },
    liker: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// The count of each piece on a page.
LikeSchema.index({ pieceId: 1, kind: 1 });

dropStaleModel('Like');

export default (mongoose.models.Like as mongoose.Model<ILike>) ||
  mongoose.model<ILike>('Like', LikeSchema);
