import type { Model } from 'mongoose';
import Charm, { type ICharm } from '../models/Charm';
import Raw, { type IRaw } from '../models/Raw';
import connectToDatabase from './mongodb';
import { withReactions } from './reactions';
import type { ActiveUser } from './session';
import { publicListFilter, searchConditions, visiblePieces } from './visibility';

// Reads used by both the API routes and the pages, so a reader gets the same
// raws and charms from either one.

interface PiecesPageOptions {
  page: number;
  limit: number;
  /** Only the user's own pieces, drafts included. */
  mine?: boolean;
  /** Text to find in the words, the tags or the author name. */
  search?: string;
}

async function getPiecesPage<T extends IRaw | ICharm>(
  kind: 'raw' | 'charm',
  model: Model<T>,
  user: ActiveUser | null,
  { page, limit, mine = false, search = '' }: PiecesPageOptions
) {
  await connectToDatabase();

  const conditions: Record<string, unknown>[] = [
    { deletedAt: null },
    mine ? { authorId: user?.id } : publicListFilter(user),
  ];
  if (search) conditions.push({ $or: await searchConditions(search, ['content', 'tags']) });
  const filter = { $and: conditions };

  const [pieces, total] = await Promise.all([
    model
      .find(filter)
      .sort({ pinned: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    model.countDocuments(filter),
  ]);

  const data = await withReactions(user, kind, await visiblePieces(user, pieces));
  return { data, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}

/** One page of raws: pinned first, then the newest. */
export const getRawsPage = (user: ActiveUser | null, options: PiecesPageOptions) =>
  getPiecesPage('raw', Raw, user, options);

/** One page of charms: pinned first, then the newest. */
export const getCharmsPage = (user: ActiveUser | null, options: PiecesPageOptions) =>
  getPiecesPage('charm', Charm, user, options);
