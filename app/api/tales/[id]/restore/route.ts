import { NextRequest, NextResponse } from 'next/server';
import Tale from '../../../../models/Tale';
import connectToDatabase from '../../../../lib/mongodb';
import { getActiveUser } from '../../../../lib/session';
import { restorableFilter, signInRequired } from '../../../../lib/ownership';
import mongoose from 'mongoose';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid tale ID' }, { status: 400 });
    }

    await connectToDatabase();
    const tale = await Tale.findOneAndUpdate(
      { _id: id, deletedAt: { $ne: null }, ...restorableFilter(user) },
      { $set: { deletedAt: null }, $unset: { deletedByAdmin: 1 } },
      { returnDocument: 'after' }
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
