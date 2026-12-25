import type { Types } from 'mongoose';
import Comment, { type IComment } from '../models/Comment';
import Like from '../models/Like';
import User from '../models/User';
import type { PieceKind, ReaderResponse } from '../types';
import { readableText } from '../utils/plainText';
import { pieceModels } from './reactions';
import type { ActiveUser } from './session';
import { getDisplayNames, publicListFilter } from './visibility';

const PAGE_SIZE = 10;
const TITLE_LIMIT = 80;

type Row = Pick<IComment, '_id' | 'kind' | 'pieceId' | 'authorId' | 'text' | 'parentId' | 'replyToId' | 'createdAt'>;

/** Ids of the pieces that readers can open. Nobody can answer on a draft or a deleted one. */
async function publicPieceIds(filter: Record<string, unknown>): Promise<Types.ObjectId[]> {
  const ids = await Promise.all(
    Object.values(pieceModels).map((model) =>
      model.find({ $and: [{ deletedAt: null }, publicListFilter(null), filter] }).distinct('_id')
    )
  );
  return ids.flat();
}

/** What names a piece in the list: its title, or its first words when it has none. */
async function pieceTitles(rows: Row[]) {
  const titles = new Map<string, string>();
  await Promise.all(
    (Object.keys(pieceModels) as PieceKind[]).map(async (kind) => {
      const ids = rows.filter((row) => row.kind === kind).map((row) => row.pieceId);
      if (ids.length === 0) return;

      const pieces = await pieceModels[kind]
        .find({ _id: { $in: ids } })
        .select(kind === 'tale' ? 'title' : 'content')
        .lean<{ _id: unknown; title?: string; content?: string }[]>();
      for (const { _id, title, content } of pieces) {
        const letters = [...(title ?? readableText(content ?? '').replace(/\s+/g, ' '))];
        titles.set(
          String(_id),
          letters.length > TITLE_LIMIT ? `${letters.slice(0, TITLE_LIMIT).join('').trimEnd()}…` : letters.join('')
        );
      }
    })
  );
  return titles;
}

interface ResponsesOptions {
  /** The comment id to continue after. */
  before: string | null;
  /** Comments on every piece. For the admin only: the caller checks that. */
  all: boolean;
}

/**
 * What others wrote to this user, newest first: comments on their pieces, and
 * answers to their own comments on any piece. The numbers of new ones are always
 * about this user's own, also when the list shows every piece.
 */
export async function listResponses(user: ActiveUser, { before, all }: ResponsesOptions) {
  // Taken first, so nothing that arrives during the reads is marked as seen later.
  const asOf = new Date();
  const [account, ownPieces, ownComments] = await Promise.all([
    User.findById(user.id).select('responsesSeenAt').lean<{ responsesSeenAt?: Date | null }>(),
    publicPieceIds({ authorId: user.id }),
    Comment.find({ authorId: user.id, deletedAt: null }).select('pieceId parentId').lean(),
  ]);
  const seenAt = account?.responsesSeenAt ?? new Date(0);
  const talkedOn = await publicPieceIds({ _id: { $in: ownComments.map((comment) => comment.pieceId) } });

  const fromOthers = { authorId: { $ne: user.id }, deletedAt: null };
  const mine = {
    ...fromOthers,
    $or: [
      { pieceId: { $in: ownPieces } },
      {
        pieceId: { $in: talkedOn },
        $or: [
          { replyToId: { $in: ownComments.map((comment) => comment._id) } },
          // An answer to a main comment names it only as the parent.
          { replyToId: null, parentId: { $in: ownComments.filter((c) => !c.parentId).map((c) => c._id) } },
        ],
      },
    ],
  };
  const listed = all ? { ...fromOthers, pieceId: { $in: await publicPieceIds({}) } } : mine;

  const [rows, newComments, newLikes] = await Promise.all([
    Comment.find(before ? { $and: [listed, { _id: { $lt: before } }] } : listed)
      .sort({ _id: -1 })
      .limit(PAGE_SIZE + 1)
      .lean<Row[]>(),
    Comment.countDocuments({ ...mine, createdAt: { $gt: seenAt } }),
    Like.countDocuments({ pieceId: { $in: ownPieces }, liker: { $ne: `u:${user.id}` }, createdAt: { $gt: seenAt } }),
  ]);
  const page = rows.slice(0, PAGE_SIZE);
  const [names, titles] = await Promise.all([getDisplayNames(page), pieceTitles(page)]);
  const ownIds = new Set(ownComments.map((comment) => String(comment._id)));

  const data: ReaderResponse[] = page.map((row) => ({
    _id: String(row._id),
    threadId: String(row.parentId ?? row._id),
    text: row.text,
    name: names.get(String(row.authorId)) ?? null,
    isReply: Boolean(row.parentId),
    reason: ownIds.has(String(row.replyToId ?? row.parentId)) ? 'reply' : 'piece',
    isNew: !all && row.createdAt > seenAt,
    piece: { _id: String(row.pieceId), kind: row.kind, title: titles.get(String(row.pieceId)) ?? '' },
    createdAt: row.createdAt.toISOString(),
  }));

  return {
    data,
    next: rows.length > PAGE_SIZE ? String(page[PAGE_SIZE - 1]._id) : null,
    newComments,
    newLikes,
    asOf: asOf.toISOString(),
  };
}

/** Everything up to this time is not new any more. It never moves back or past now. */
export async function markResponsesSeen(user: ActiveUser, until: Date) {
  await User.updateOne(
    { _id: user.id },
    { $max: { responsesSeenAt: new Date(Math.min(until.getTime(), Date.now())) } },
    // Looking at the dashboard is no change to the account.
    { timestamps: false }
  );
}
