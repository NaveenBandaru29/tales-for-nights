import { NextRequest, NextResponse } from 'next/server';
import Tale from '../../../../models/Tale';
import connectToDatabase from '../../../../lib/mongodb';
import { isAdmin } from '../../../../lib/jwt';
import mongoose from 'mongoose';

export async function PATCH(request: NextRequest, { params }: any) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid tale ID' }, { status: 400 });
    }

    await connectToDatabase();
    const tale = await Tale.findOneAndUpdate(
      { _id: id, deletedAt: { $ne: null } },
      { deletedAt: null },
      { new: true }
    );

    if (!tale) {
      return NextResponse.json({ success: false, error: 'Tale not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: tale });
  } catch (error) {
    console.error('Error restoring tale:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
