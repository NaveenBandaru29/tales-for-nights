import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/app/lib/mongodb';
import { clientIp, takeSlot } from '@/app/lib/loginRateLimit';
import { currentLiker, findPublicPiece, isPieceKind, newGuest, setLike, withReactions } from '@/app/lib/reactions';
import { readJsonObject } from '@/app/lib/request';
import { getActiveUser, refuseForeignChange } from '@/app/lib/session';

const HOUR_MS = 60 * 60 * 1000;
// High, because people on one network share an address.
const GUEST_LIKES_PER_HOUR = 60;

function refuse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

// Public route: a guest can like without an account.
// PUT /api/reactions/like  { kind: 'tale' | 'raw' | 'charm', id, liked: boolean }
export async function PUT(request: NextRequest) {
  const refused = refuseForeignChange(request);
  if (refused) return refused;

  try {
    const body = await readJsonObject(request);
    const { kind, id, liked } = body ?? {};
    if (
      !isPieceKind(kind) ||
      typeof id !== 'string' ||
      !mongoose.isObjectIdOrHexString(id) ||
      typeof liked !== 'boolean'
    ) {
      return refuse('Send the kind, the id and liked.', 400);
    }

    await connectToDatabase();
    const user = await getActiveUser(request);
    if (!(await findPublicPiece(kind, id))) return refuse('This piece is no longer here.', 404);

    let liker = await currentLiker(user);
    let guest: ReturnType<typeof newGuest> | null = null;

    if (liked && !user) {
      // A script can drop the cookie each time, so count the address it sends from.
      if (!(await takeSlot(`like:${clientIp(request)}`, GUEST_LIKES_PER_HOUR, HOUR_MS))) {
        return refuse('Too many likes came from your network. Please try again later.', 429);
      }
      if (!liker) {
        guest = newGuest();
        liker = guest.liker;
      }
    }

    // A guest without a cookie has no like to take back.
    if (liker) await setLike(kind, id, liker, liked);

    const [{ likeCount }] = await withReactions(user, kind, [{ _id: new mongoose.Types.ObjectId(id) }]);
    const response = NextResponse.json({ success: true, data: { liked, likeCount } });
    guest?.remember(response);
    return response;
  } catch (error) {
    console.error('Error saving a like:', error);
    return refuse('Could not save your like. Please try again.', 500);
  }
}
