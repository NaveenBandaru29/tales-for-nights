import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { addComment, listComments } from '@/app/lib/comments';
import connectToDatabase from '@/app/lib/mongodb';
import { signInRequired } from '@/app/lib/ownership';
import { findPublicPiece, isPieceKind } from '@/app/lib/reactions';
import { readJsonObject } from '@/app/lib/request';
import { getActiveUser } from '@/app/lib/session';
import { cleanComment, commentError } from '@/app/utils/commentRules';

function refuse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

const isId = (value: unknown): value is string =>
  typeof value === 'string' && mongoose.isObjectIdOrHexString(value);

const pieceIsGone = () => refuse('This piece is no longer here.', 404);

// Public route: one page of main comments, newest first.
// GET /api/comments?kind=raw&id=...&before=<comment id>
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const kind = searchParams.get('kind');
    const id = searchParams.get('id');
    const before = searchParams.get('before');
    if (!isPieceKind(kind) || !isId(id) || (before !== null && !isId(before))) {
      return refuse('Send the kind and the id of a piece.', 400);
    }

    await connectToDatabase();
    const piece = await findPublicPiece(kind, id);
    if (!piece) return pieceIsGone();

    const result = await listComments(await getActiveUser(request), piece, before);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Error reading comments:', error);
    return refuse('Internal server error', 500);
  }
}

// Members only.
// POST /api/comments  { kind, id, text, replyTo?: <comment id> }
export async function POST(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { kind, id, text: rawText, replyTo = null } = (await readJsonObject(request)) ?? {};
    if (!isPieceKind(kind) || !isId(id) || (replyTo !== null && !isId(replyTo))) {
      return refuse('Send the kind and the id of a piece.', 400);
    }

    const text = typeof rawText === 'string' ? cleanComment(rawText) : '';
    const problem = commentError(text);
    if (problem) return refuse(problem, 400);

    await connectToDatabase();
    const piece = await findPublicPiece(kind, id);
    if (!piece) return pieceIsGone();

    const result = await addComment(user, piece, text, replyTo);
    if (result.error !== undefined) return refuse(result.error, result.status);

    return NextResponse.json(
      { success: true, data: result.comment, commentCount: result.commentCount },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error saving a comment:', error);
    return refuse('Could not post your comment. Please try again.', 500);
  }
}
