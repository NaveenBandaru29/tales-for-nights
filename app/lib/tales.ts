import mongoose from 'mongoose';
import Tale from '../models/Tale';
import connectToDatabase from './mongodb';
import { withReactions } from './reactions';
import type { ActiveUser } from './session';
import { publicListFilter, readableFilter, searchConditions, visiblePieces } from './visibility';

// Reads used by both the API routes and the pages, so a reader gets the same
// tales from either one.

interface TalesPageOptions {
  page: number;
  limit: number;
  /** Only the user's own tales, drafts included. */
  mine?: boolean;
  /** Text to find in the title, the overview, the tags or the author name. */
  search?: string;
}

/** One page of tales, newest first, without the full text of each. */
export async function getTalesPage(
  user: ActiveUser | null,
  { page, limit, mine = false, search = '' }: TalesPageOptions
) {
  await connectToDatabase();

  // Each condition stands on its own: a search never widens what a reader may see.
  const conditions: Record<string, unknown>[] = [
    { deletedAt: null },
    mine ? { authorId: user?.id } : publicListFilter(user),
  ];
  if (search) {
    conditions.push({ $or: await searchConditions(search, ['title', 'description', 'tags']) });
  }
  const filter = { $and: conditions };
  const [tales, total] = await Promise.all([
    Tale.find(filter)
      .select('-content')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Tale.countDocuments(filter),
  ]);

  const data = await withReactions(user, 'tale', await visiblePieces(user, tales));
  return { data, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}

/** Whether an address leads to a tale. Reads no text, so it is quick. */
export async function taleExists(id: string, isGuest: boolean) {
  if (!mongoose.Types.ObjectId.isValid(id)) return false;

  await connectToDatabase();
  return Boolean(
    await Tale.exists({ _id: id, deletedAt: null, ...(isGuest ? readableFilter(null) : {}) })
  );
}

/** Title and author of a tale that everyone may read, for its preview picture. */
export async function getTaleForCard(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  await connectToDatabase();
  const tale = await Tale.findOne({ _id: id, deletedAt: null, ...readableFilter(null) })
    .select('title author authorId submissionId')
    .lean();
  return tale && (await visiblePieces(null, [tale]))[0];
}

/** `[newer, tale, older]`, or null when this user may not read the tale. */
export async function getTaleWithNeighbours(user: ActiveUser | null, id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  await connectToDatabase();

  // Readers cannot open a draft or a piece dated in the future, even by ID.
  const tale = await Tale.findOne({ _id: id, deletedAt: null, ...readableFilter(user) }).lean();
  if (!tale) return null;

  // The links to the neighbours need only a title.
  const visible = { ...publicListFilter(user), deletedAt: null };
  const [older, newer, [shown]] = await Promise.all([
    Tale.findOne({ ...visible, createdAt: { $lt: tale.createdAt } })
      .select('title')
      .sort({ createdAt: -1 }),
    Tale.findOne({ ...visible, createdAt: { $gt: tale.createdAt } })
      .select('title')
      .sort({ createdAt: 1 }),
    visiblePieces(user, [tale]).then((tales) => withReactions(user, 'tale', tales)),
  ]);

  return [newer, shown, older];
}
