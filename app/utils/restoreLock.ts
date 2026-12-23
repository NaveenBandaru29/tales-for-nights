/** Why this person cannot restore a deleted piece, or null. The same rule as `restorableFilter`. */
export function restoreLock(user: { isAdmin: boolean }, piece: { deletedByAdmin?: boolean }): string | null {
  return piece.deletedByAdmin && !user.isAdmin
    ? 'An admin deleted this. Only an admin can restore it.'
    : null;
}
