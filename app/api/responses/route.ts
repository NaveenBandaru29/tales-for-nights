import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { signInRequired } from '@/app/lib/ownership';
import { readJsonObject } from '@/app/lib/request';
import { listResponses, markResponsesSeen } from '@/app/lib/responses';
import { getActiveUser } from '@/app/lib/session';

function refuse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

// Members only: what others wrote on their pieces or answered to them.
// GET /api/responses?before=<comment id>&all=1  (`all` is for the admin)
export async function GET(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { searchParams } = request.nextUrl;
    const all = searchParams.get('all') === '1';
    if (all && !user.isAdmin) return refuse('Only an admin can see this.', 403);

    const before = searchParams.get('before');
    if (before !== null && !mongoose.isObjectIdOrHexString(before)) return refuse('Invalid comment ID', 400);

    return NextResponse.json({ success: true, ...(await listResponses(user, { before, all })) });
  } catch (error) {
    console.error('Error reading responses:', error);
    return refuse('Internal server error', 500);
  }
}

// POST /api/responses  { until: <the `asOf` of the list that was shown> }
export async function POST(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { until } = (await readJsonObject(request)) ?? {};
    const time = typeof until === 'string' ? new Date(until) : null;
    if (!time || Number.isNaN(time.getTime())) return refuse('Send the time of the list.', 400);

    await markResponsesSeen(user, time);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking responses as seen:', error);
    return refuse('Internal server error', 500);
  }
}
