
// app/api/tales/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Tale from '../../../models/Tale';
import connectToDatabase from '../../../lib/mongodb';
import { getActiveUser } from '../../../lib/session';
import { deletedFields, manageableFilter, signInRequired } from '../../../lib/ownership';
import { readPiece } from '../../../lib/pieceInput';
import { getTaleWithNeighbours } from '../../../lib/tales';
import mongoose from 'mongoose';

// interface RouteParams {
//   params: {
//     id: string;
//   };
// }

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid tale ID' },
        { status: 400 }
      );
    }

    const data = await getTaleWithNeighbours(await getActiveUser(request), id);

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Tale not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error fetching tale:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid tale ID' },
        { status: 400 }
      );
    }

    const input = await readPiece(request, ['title', 'description', 'content']);
    if (input.error !== undefined) {
      return NextResponse.json({ success: false, error: input.error }, { status: 400 });
    }
    const { title, description, content, tags } = input.piece;

    if (!title && !description && !content) {
      return NextResponse.json(
        { success: false, error: 'At least one field to update is required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updateData: Record<string, unknown> = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (content) updateData.content = content;
    // Without tags in the body, the piece keeps the ones it has.
    if (tags !== undefined) updateData.tags = tags;

    const tale = await Tale.findOneAndUpdate(
      { _id: id, deletedAt: null, ...manageableFilter(user) },
      updateData,
      { returnDocument: 'after', runValidators: true }
    );

    if (!tale) {
      return NextResponse.json(
        { success: false, error: 'Tale not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: tale,
    });
  } catch (error) {
    console.error('Error updating tale:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid tale ID' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const tale = await Tale.findOneAndUpdate(
      { _id: id, deletedAt: null, ...manageableFilter(user) },
      deletedFields(user),
      { returnDocument: 'after' }
    );

    if (!tale) {
      return NextResponse.json(
        { success: false, error: 'Tale not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error('Error deleting tale:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}