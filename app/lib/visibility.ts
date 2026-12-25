import User from '../models/User';
import { escapeRegex } from '../utils/helpers';
import type { ActiveUser } from './session';

type Filter = Record<string, unknown>;

function publicConditions(): Filter[] {
  return [
    { publishAt: null, status: { $ne: 'draft' } },
    { publishAt: { $lte: new Date() } },
  ];
}

// What readers may see. A draft shows up only once its `publishAt` time has
// come, so a scheduled piece goes public on its own. Pieces without `status`
// or `publishAt` stay public as before. Admins see everything.
export function publicListFilter(user: ActiveUser | null): Filter {
  return user?.isAdmin ? {} : { $or: publicConditions() };
}

/** One piece by ID: as above, and a member may also open their own drafts. */
export function readableFilter(user: ActiveUser | null): Filter {
  if (!user || user.isAdmin) return publicListFilter(user);

  return { $or: [...publicConditions(), { authorId: user.id }] };
}

interface OwnedPiece {
  authorId?: unknown;
  submissionId?: string | null;
  author?: string | null;
}

/** The account name readers see. Empty when it is also the login name, so no
 * reader learns what an account signs in with. */
function displayName({ name, username }: { name?: string | null; username: string }) {
  const shown = (name ?? '').trim();
  return shown.toLowerCase() === username.toLowerCase() ? '' : shown;
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

/**
 * Finds text in editor HTML the way a reader sees it: across bold words and
 * line ends, but not inside a tag, so "strong" is no match for bold words.
 */
function htmlPattern(search: string) {
  const words = search.trim().split(/\s+/).map((word) =>
    [...word].map((letter) => escapeRegex(ENTITIES[letter] ?? letter)).join('(?:<[^>]*>)*')
  );
  return { $regex: `${words.join('(?:\\s|&nbsp;|<[^>]*>)+')}(?![^<>]*>)`, $options: 'i' };
}

/** The most accounts one search looks through. */
const MAX_AUTHORS = 200;

/**
 * Conditions that find text in the given fields or in the author name that
 * readers see. The stored `author` counts only on guest pieces: on others it
 * can be a login name, and a match would give that away.
 */
export async function searchConditions(search: string, fields: string[]): Promise<Filter[]> {
  const pattern = { $regex: escapeRegex(search), $options: 'i' };
  const users = await User.find({ name: pattern }).select('name username').limit(MAX_AUTHORS).lean();
  const authorIds = users.filter(displayName).map((user) => user._id);

  return [
    ...fields.map((field) => ({ [field]: field === 'content' ? htmlPattern(search) : pattern })),
    { submissionId: { $ne: null }, author: pattern },
    { submissionId: null, authorId: { $in: authorIds } },
  ];
}

/** Display names by account id. Accounts without a name to show are left out. */
export async function getDisplayNames(pieces: OwnedPiece[]) {
  const ids = new Set(
    pieces.filter((piece) => piece.authorId && !piece.submissionId).map((piece) => String(piece.authorId))
  );
  const names = new Map<string, string>();
  if (ids.size === 0) return names;

  const users = await User.find({ _id: { $in: [...ids] } }).select('name username').lean();
  for (const user of users) {
    const shown = displayName(user);
    if (shown) names.set(String(user._id), shown);
  }
  return names;
}

/**
 * Pieces as this user may see them. Only an admin and the owner get the account
 * and submission ids. `author` is the guest's name on a guest piece, else the
 * display name of the owner's account, or null. The stored text is not used for
 * the latter: on older pieces it can be the login name.
 */
export async function visiblePieces<T extends OwnedPiece>(user: ActiveUser | null, pieces: T[]) {
  const names = await getDisplayNames(pieces);

  return pieces.map((piece) => {
    const { authorId, submissionId, ...rest } = piece;
    const author = (submissionId ? piece.author : names.get(String(authorId))) ?? null;
    const canSeeIds = user && (user.isAdmin || String(authorId) === user.id);
    return canSeeIds ? { ...piece, author } : { ...rest, author };
  });
}
