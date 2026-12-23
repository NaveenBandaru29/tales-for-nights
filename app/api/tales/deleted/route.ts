import { NextRequest, NextResponse } from 'next/server';
import Tale from '../../../models/Tale';
import connectToDatabase from '../../../lib/mongodb';
import { getActiveUser } from '../../../lib/session';
import { manageableFilter, signInRequired } from '../../../lib/ownership';

export async function GET(request: NextRequest) {
  try {
    const user = await getActiveUser(request);
    if (!user) return signInRequired();

    await connectToDatabase();
    const tales = await Tale.find({ deletedAt: { $ne: null }, ...manageableFilter(user) }).sort({ deletedAt: -1 });

    return NextResponse.json({ success: true, data: tales });
  } catch (error) {
    console.error('Error fetching deleted tales:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
