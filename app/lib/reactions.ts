import { createHash, randomUUID } from 'crypto';
import type { Model, Types } from 'mongoose';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import Charm from '../models/Charm';
import Comment from '../models/Comment';
import Like from '../models/Like';
import Raw from '../models/Raw';
import Tale from '../models/Tale';
import { PIECE_KINDS, type PieceKind, type Reactions } from '../types';
import type { ActiveUser } from './session';
import { publicListFilter } from './visibility';

const GUEST_COOKIE = 'reader';
const GUEST_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const YEAR_SECONDS = 365 * 24 * 60 * 60;

interface PieceOwner {
  _id: Types.ObjectId;
  authorId?: Types.ObjectId | null;
  /** Set on pieces that a guest sent in. */
  submissionId?: string | null;
}

export type PublicPiece = PieceOwner & { kind: PieceKind };

export const pieceModels: Record<PieceKind, Model<PieceOwner>> = { tale: Tale, raw: Raw, charm: Charm };

export const isPieceKind = (value: unknown): value is PieceKind =>
  PIECE_KINDS.includes(value as PieceKind);

/**
 * A piece that readers can open, or null. A draft or a deleted one takes no likes
 * and no comments, also from an admin.
 */
export async function findPublicPiece(kind: PieceKind, id: string): Promise<PublicPiece | null> {
  const piece = await pieceModels[kind]
    .findOne({ _id: id, deletedAt: null, ...publicListFilter(null) })
    .select('authorId submissionId')
    .lean<PieceOwner>();
  return piece && { ...piece, kind };
}

/** Only a hash is stored, so a look at the database does not give away a guest's cookie. */
const guestLiker = (guestId: string) => `g:${createHash('sha256').update(guestId).digest('hex')}`;

/** Who is asking: the account, the guest of this browser, or null for a guest who never liked. */
export async function currentLiker(user: ActiveUser | null): Promise<string | null> {
  if (user) return `u:${user.id}`;
  const guestId = (await cookies()).get(GUEST_COOKIE)?.value;
  return guestId && GUEST_ID.test(guestId) ? guestLiker(guestId) : null;
}

/** A new guest. Call `remember` on the answer, so the browser is known next time. */
export function newGuest() {
  const guestId = randomUUID();
  return {
    liker: guestLiker(guestId),
    remember: (response: NextResponse) =>
      response.cookies.set(GUEST_COOKIE, guestId, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: YEAR_SECONDS,
      }),
  };
}

/** Like or unlike. It sets a state, so the same request twice changes nothing. */
export async function setLike(kind: PieceKind, pieceId: string, liker: string, liked: boolean) {
  const _id = `${kind}:${pieceId}:${liker}`;
  if (!liked) {
    await Like.deleteOne({ _id });
    return;
  }

  try {
    await Like.updateOne({ _id }, { $setOnInsert: { kind, pieceId, liker } }, { upsert: true });
  } catch (error) {
    // Two taps at the same moment: the other one has saved the like.
    if ((error as { code?: number }).code !== 11000) throw error;
  }
}

/** Likes by piece id, for one page of pieces. */
async function countLikes(kind: PieceKind, ids: unknown[], liker: string | null) {
  const rows = await Like.aggregate<{ _id: unknown; likeCount: number; liked: boolean }>([
    { $match: { kind, pieceId: { $in: ids } } },
    {
      $group: {
        _id: '$pieceId',
        likeCount: { $sum: 1 },
        liked: { $max: { $eq: ['$liker', liker] } },
      },
    },
  ]);
  return new Map(rows.map(({ _id, likeCount, liked }) => [String(_id), { likeCount, liked }]));
}

/** Comments and replies by piece id, for one page of pieces. */
async function countAllComments(kind: PieceKind, ids: unknown[]) {
  const rows = await Comment.aggregate<{ _id: unknown; total: number }>([
    { $match: { kind, pieceId: { $in: ids }, deletedAt: null } },
    { $group: { _id: '$pieceId', total: { $sum: 1 } } },
  ]);
  return new Map(rows.map(({ _id, total }) => [String(_id), total]));
}

/** The pieces with their counts, and whether this reader is one of those who liked them. */
export async function withReactions<T extends { _id: unknown }>(
  user: ActiveUser | null,
  kind: PieceKind,
  pieces: T[]
): Promise<(T & Reactions)[]> {
  if (pieces.length === 0) return [];

  const ids = pieces.map((piece) => piece._id);
  const liker = await currentLiker(user);
  const [likes, comments] = await Promise.all([countLikes(kind, ids, liker), countAllComments(kind, ids)]);
  return pieces.map((piece) => ({
    ...piece,
    ...(likes.get(String(piece._id)) ?? { likeCount: 0, liked: false }),
    commentCount: comments.get(String(piece._id)) ?? 0,
  }));
}
