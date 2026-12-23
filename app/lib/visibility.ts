import { NextRequest } from 'next/server';
import { isAdmin } from './jwt';

// What readers may see. A draft shows up only once its `publishAt` time has
// come, so a scheduled piece goes public on its own. Pieces without `status`
// or `publishAt` stay public as before. Admins see everything.
export function publicListFilter(request: NextRequest): Record<string, unknown> {
  if (isAdmin(request)) return {};

  const now = new Date();
  return {
    $or: [
      { publishAt: null, status: { $ne: 'draft' } },
      { publishAt: { $lte: now } },
    ],
  };
}
