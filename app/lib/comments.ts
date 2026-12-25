import { createHash } from 'crypto';
import type { QueryFilter, Types } from 'mongoose';
import Comment, { type IComment } from '../models/Comment';
import type { PieceComment, PieceKind } from '../types';
import { releaseSlot, takeSlot } from './loginRateLimit';
import { findPublicPiece, type PublicPiece } from './reactions';
import type { ActiveUser } from './session';
import { getDisplayNames } from './visibility';

const PAGE_SIZE = 10;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const LIMIT_PER_TEN_MINUTES = 10;
const LIMIT_PER_DAY = 100;

type Row = Pick<IComment, '_id' | 'kind' | 'pieceId' | 'authorId' | 'text' | 'parentId' | 'replyToId' | 'deletedAt' | 'createdAt'>;

/** The writer clears their own pieces, the admin every piece. */
const moderates = (user: ActiveUser | null, piece: PublicPiece) =>
  Boolean(user && (user.isAdmin || String(piece.authorId) === user.id));

export const countComments = (kind: PieceKind, pieceId: Types.ObjectId) =>
  Comment.countDocuments({ kind, pieceId, deletedAt: null });

/** Rows as this reader may see them. No account id and no login name goes out. */
async function toComments(
  user: ActiveUser | null,
  piece: PublicPiece,
  rows: Row[],
  pinnedId?: Types.ObjectId
): Promise<PieceComment[]> {
  const [answered, counts] = await Promise.all([
    Comment.find({ _id: { $in: rows.flatMap((row) => row.replyToId ?? []) }, deletedAt: null })
      .select('authorId')
      .lean(),
    Comment.aggregate<{ _id: unknown; total: number }>([
      { $match: { parentId: { $in: rows.filter((row) => !row.parentId).map((row) => row._id) }, deletedAt: null } },
      { $group: { _id: '$parentId', total: { $sum: 1 } } },
    ]),
  ]);
  const names = await getDisplayNames([...rows, ...answered]);
  const answeredBy = new Map(answered.map((row) => [String(row._id), String(row.authorId)]));
  const replyCounts = new Map(counts.map(({ _id, total }) => [String(_id), total]));
  const canModerate = moderates(user, piece);

  return rows.map((row) => {
    const authorId = String(row.authorId);
    const isDeleted = Boolean(row.deletedAt);
    const answeredId = answeredBy.get(String(row.replyToId));
    const replyCount = replyCounts.get(String(row._id)) ?? 0;

    return {
      _id: String(row._id),
      parentId: row.parentId ? String(row.parentId) : null,
      text: isDeleted ? '' : row.text,
      name: isDeleted ? null : names.get(authorId) ?? null,
      // The admin owns the pieces that guests sent in, but did not write them.
      isWriter: !isDeleted && !piece.submissionId && authorId === String(piece.authorId),
      replyTo: answeredId ? { name: names.get(answeredId) ?? null } : null,
      replyCount,
      isDeleted,
      canDelete: canModerate || (!isDeleted && authorId === user?.id),
      isPinned: String(row._id) === String(pinnedId),
      canPin: canModerate && !isDeleted && !row.parentId,
      deletesReplies: canModerate,
      createdAt: row.createdAt.toISOString(),
    };
  });
}

/** One page of rows. `next` is the id to continue from, or null at the end. */
async function readPage(filter: QueryFilter<IComment>, direction: 1 | -1, from: string | null) {
  const rows: Row[] = await Comment.find(from ? { $and: [filter, { _id: direction === 1 ? { $gt: from } : { $lt: from } }] } : filter)
    .sort({ _id: direction })
    .limit(PAGE_SIZE + 1)
    .lean();
  const page = rows.slice(0, PAGE_SIZE);
  return { page, next: rows.length > PAGE_SIZE ? String(page[PAGE_SIZE - 1]._id) : null };
}

const findPinned = ({ kind, _id: pieceId }: PublicPiece): Promise<Row | null> =>
  Comment.findOne({ kind, pieceId, parentId: null, deletedAt: null, pinnedAt: { $ne: null } })
    .sort({ pinnedAt: -1 })
    .lean();

/**
 * Main comments of a piece, newest first. A deleted one stays as an empty line
 * while it still has replies, because those are other people's words. The pinned one
 * leads the first page, and comes again on the later page where it has its place.
 */
export async function listComments(user: ActiveUser | null, piece: PublicPiece, before: string | null) {
  const { kind, _id: pieceId } = piece;
  const [answered, pinned] = await Promise.all([
    Comment.distinct('parentId', { kind, pieceId, parentId: { $ne: null }, deletedAt: null }),
    findPinned(piece),
  ]);
  const { page, next } = await readPage(
    { kind, pieceId, parentId: null, $or: [{ deletedAt: null }, { _id: { $in: answered } }] },
    -1,
    before
  );
  const rows =
    pinned && !before ? [pinned, ...page.filter((row) => String(row._id) !== String(pinned._id))] : page;
  const [data, commentCount] = await Promise.all([
    toComments(user, piece, rows, pinned?._id),
    countComments(kind, pieceId),
  ]);
  return { data, next, commentCount };
}

/** A comment with the piece it is on, or null when readers cannot open that piece. */
async function findWithPiece(id: string) {
  const comment: Row | null = await Comment.findById(id).lean();
  const piece = comment && (await findPublicPiece(comment.kind, String(comment.pieceId)));
  return piece ? { comment: comment as Row, piece } : null;
}

/** Replies of a main comment, oldest first. Null when there is no such comment. */
export async function listReplies(user: ActiveUser | null, id: string, after: string | null) {
  const found = await findWithPiece(id);
  if (!found || found.comment.parentId) return null;

  const { page, next } = await readPage({ parentId: found.comment._id, deletedAt: null }, 1, after);
  // A deleted comment without replies is not there any more.
  if (found.comment.deletedAt && page.length === 0 && !after) return null;
  return { data: await toComments(user, found.piece, page), next };
}

type AddResult =
  | { comment: PieceComment; commentCount: number; error?: undefined }
  | { error: string; status: 404 | 409 | 429 };

/** Save a comment, or a reply when `replyTo` names a comment on the same piece. */
export async function addComment(
  user: ActiveUser,
  piece: PublicPiece,
  text: string,
  replyTo: string | null
): Promise<AddResult> {
  const { kind, _id: pieceId } = piece;
  const target: Row | null = replyTo
    ? await Comment.findOne({ _id: replyTo, kind, pieceId, deletedAt: null }).lean()
    : null;
  if (replyTo && !target) return { error: 'This comment was deleted.', status: 404 };

  // A double tap sends the same words twice. Only the first one gets this slot.
  const place = [user.id, kind, String(pieceId), replyTo ?? '', text].join('\n');
  const sameWords = `comment-same:${createHash('sha256').update(place).digest('hex')}`;
  if (!(await takeSlot(sameWords, 1, MINUTE_MS))) {
    return { error: 'You have just posted this.', status: 409 };
  }

  const refuse = async (error: string): Promise<AddResult> => {
    // It was not posted, so the same words may come again.
    await releaseSlot(sameWords);
    return { error, status: 429 };
  };
  if (!(await takeSlot(`comment:${user.id}`, LIMIT_PER_TEN_MINUTES, 10 * MINUTE_MS))) {
    return refuse('You are writing very fast. Please wait a few minutes.');
  }
  if (!(await takeSlot(`comment-day:${user.id}`, LIMIT_PER_DAY, DAY_MS))) {
    return refuse('That is a lot of comments for one day. Please come back tomorrow.');
  }

  const saved = await Comment.create({
    kind,
    pieceId,
    authorId: user.id,
    text,
    // Replies are one level deep: an answer to a reply goes under the same main comment.
    parentId: target ? target.parentId ?? target._id : null,
    replyToId: target?.parentId ? target._id : null,
  });

  const [[comment], commentCount] = await Promise.all([
    toComments(user, piece, [saved.toObject()]),
    countComments(kind, pieceId),
  ]);
  return { comment, commentCount };
}

/**
 * Delete a comment. Returns the count that is left, or null when this user may
 * not delete it. A member takes back only their own words. When the writer or
 * the admin deletes a main comment, its replies go too.
 */
export async function deleteComment(user: ActiveUser, id: string): Promise<number | null> {
  const found = await findWithPiece(id);
  if (!found) return null;

  const { comment, piece } = found;
  const deleted = { $set: { deletedAt: new Date() } };
  let changed: number;

  if (moderates(user, piece)) {
    const { modifiedCount } = await Comment.updateMany(
      { $or: [{ _id: comment._id }, { parentId: comment._id }], deletedAt: null },
      deleted
    );
    changed = modifiedCount;
  } else {
    const { modifiedCount } = await Comment.updateOne(
      { _id: comment._id, authorId: user.id, deletedAt: null },
      deleted
    );
    changed = modifiedCount;
  }

  return changed > 0 ? countComments(piece.kind, piece._id) : null;
}

/**
 * Pin a main comment to the top of its piece, in place of the one there now, or unpin
 * it. False when there is no such comment, or this user may not pin on this piece.
 */
export async function setPinned(user: ActiveUser, id: string, pinned: boolean): Promise<boolean> {
  const found = await findWithPiece(id);
  if (!found || !moderates(user, found.piece)) return false;

  const { _id, kind, pieceId } = found.comment;
  const { matchedCount } = await Comment.updateOne(
    { _id, parentId: null, deletedAt: null },
    { $set: { pinnedAt: pinned ? new Date() : null } }
  );
  if (matchedCount === 0) return false;

  if (pinned) {
    await Comment.updateMany(
      { kind, pieceId, parentId: null, pinnedAt: { $ne: null }, _id: { $ne: _id } },
      { $set: { pinnedAt: null } }
    );
  }
  return true;
}
