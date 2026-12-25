import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { deleteComment, setPinned } from '@/app/lib/comments';
import connectToDatabase from '@/app/lib/mongodb';
import { signInRequired } from '@/app/lib/ownership';
import { readJsonObject } from '@/app/lib/request';
import { getActiveUser } from '@/app/lib/session';

// A member their own comment, the writer any on their pieces, the admin any.
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { id } = await params;
    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json({ success: false, error: 'Invalid comment ID' }, { status: 400 });
    }

    await connectToDatabase();
    const commentCount = await deleteComment(user, id);
    if (commentCount === null) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, commentCount });
  } catch (error) {
    console.error('Error deleting a comment:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// The writer on their pieces, the admin on any. One main comment per piece.
// PATCH /api/comments/:id  { pinned: boolean }
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { id } = await params;
    const { pinned } = (await readJsonObject(request)) ?? {};
    if (!mongoose.isObjectIdOrHexString(id) || typeof pinned !== 'boolean') {
      return NextResponse.json({ success: false, error: 'Send a comment ID and pinned.' }, { status: 400 });
    }

    await connectToDatabase();
    if (!(await setPinned(user, id, pinned))) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error pinning a comment:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
