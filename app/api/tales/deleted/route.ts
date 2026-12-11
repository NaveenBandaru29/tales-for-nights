import { NextRequest, NextResponse } from 'next/server';
import Tale from '../../../models/Tale';
import connectToDatabase from '../../../lib/mongodb';
import { isAdmin } from '../../../lib/jwt';

export async function GET(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const tales = await Tale.find({ deletedAt: { $ne: null } }).sort({ deletedAt: -1 });

    return NextResponse.json({ success: true, data: tales });
  } catch (error) {
    console.error('Error fetching deleted tales:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
