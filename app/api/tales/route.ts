// app/api/tales/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Tale from '../../models/Tale';
import connectToDatabase from '../../lib/mongodb';
import { getActiveUser } from '../../lib/session';
import { newPieceFields, signInRequired } from '../../lib/ownership';
import { readPiece } from '../../lib/pieceInput';
import { readPaging, readSearch } from '../../lib/request';
import { getTalesPage } from '../../lib/tales';

export async function GET(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    const searchParams = request.nextUrl.searchParams;
    const mine = searchParams.get('mine') === '1';
    if (mine && !user) return signInRequired();

    return NextResponse.json({
      success: true,
      ...(await getTalesPage(user, { ...readPaging(searchParams), mine, search: readSearch(searchParams) })),
    });
  } catch (error) {
    console.error('Error fetching tales:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const input = await readPiece(request, ['title', 'description', 'content']);
    if (input.error !== undefined) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }
    const { title, description, content, tags } = input.piece;

    if (!title || !description || !content) {
      return NextResponse.json(
        { success: false, error: 'Title, description, and content are required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const tale = new Tale({
      title,
      description,
      content,
      tags,
      ...newPieceFields(user),
    });

    await tale.save();

    return NextResponse.json({
      success: true,
      data: tale,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating tale:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
