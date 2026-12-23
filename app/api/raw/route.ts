// app/api/raw/route.ts
import { getActiveUser } from '@/app/lib/session';
import { newPieceFields, signInRequired } from '@/app/lib/ownership';
import { getRawsPage } from '@/app/lib/pieces';
import { readPiece } from '@/app/lib/pieceInput';
import { readPaging, readSearch } from '@/app/lib/request';
import connectToDatabase from '@/app/lib/mongodb';
import Raw from '@/app/models/Raw';
import { NextRequest, NextResponse } from 'next/server';

// GET - Get all RAWs with pagination and search
export async function GET(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    const searchParams = request.nextUrl.searchParams;
    const mine = searchParams.get('mine') === '1';
    if (mine && !user) return signInRequired();

    const result = await getRawsPage(user, {
      ...readPaging(searchParams),
      mine,
      search: readSearch(searchParams),
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Error fetching RAWs:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new RAW (any signed-in user)
export async function POST(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const input = await readPiece(request, ['content']);
    if (input.error !== undefined) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }
    const { content, pinned, tags } = input.piece;

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content is required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const newRaw = await Raw.create({
      content,
      tags,
      // Only an admin may pin.
      pinned: user.isAdmin && pinned === true,
      ...newPieceFields(user),
    });

    return NextResponse.json({ success: true, data: newRaw }, { status: 201 });
  } catch (error) {
    console.error('Error creating RAW:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}