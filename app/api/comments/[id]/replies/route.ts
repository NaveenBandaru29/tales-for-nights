import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { listReplies } from '@/app/lib/comments';
import connectToDatabase from '@/app/lib/mongodb';
import { getActiveUser } from '@/app/lib/session';

// Public route: one page of replies, oldest first.
// GET /api/comments/:id/replies?after=<reply id>
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const after = request.nextUrl.searchParams.get('after');
    if (![id, after ?? id].every((value) => mongoose.isObjectIdOrHexString(value))) {
      return NextResponse.json({ success: false, error: 'Invalid comment ID' }, { status: 400 });
    }

    await connectToDatabase();
    const result = await listReplies(await getActiveUser(request), id, after);
    if (!result) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Error reading replies:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
