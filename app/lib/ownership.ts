// lib/ownership.ts
import { NextResponse } from 'next/server';
import type { ActiveUser } from './session';

type Filter = Record<string, unknown>;

/**
 * Which pieces this user may edit or delete: an admin any piece, a
 * member only their own. Spread it into the same query that makes the change,
 * so a piece of someone else is simply "not found". Pieces without `authorId`
 * match no member, so they stay with the admin.
 */
export function manageableFilter(user: ActiveUser): Filter {
  return user.isAdmin ? {} : { authorId: user.id };
}

/**
 * Which deleted pieces this user may bring back. A piece an admin deleted stays
 * down until an admin restores it, also when the member owns it. Pieces deleted
 * before `deletedByAdmin` existed have no value, so their owner can restore them.
 */
export function restorableFilter(user: ActiveUser): Filter {
  return user.isAdmin ? {} : { ...manageableFilter(user), deletedByAdmin: { $ne: true } };
}

/** What a delete sets. The piece stays in the recycle bin. */
export function deletedFields(user: ActiveUser) {
  return { deletedAt: new Date(), deletedByAdmin: user.isAdmin };
}

/** Fields the server sets on a new piece. Nothing here comes from the body. */
export function newPieceFields(user: ActiveUser) {
  return {
    authorId: user.id,
    // Readers can see this, so it is never the login name.
    author: user.name || null,
    status: 'published' as const,
    publishAt: null,
  };
}

export function signInRequired() {
  return NextResponse.json(
    { success: false, error: 'Please sign in first.' },
    { status: 401 }
  );
}
