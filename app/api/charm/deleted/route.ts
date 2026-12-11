import { isAdmin } from '@/app/lib/jwt';
import connectToDatabase from '@/app/lib/mongodb';
import Charm from '@/app/models/Charm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        if (!isAdmin(request)) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        await connectToDatabase();
        const charms = await Charm.find({ deletedAt: { $ne: null } }).sort({ deletedAt: -1 });

        return NextResponse.json({ success: true, data: charms });
    } catch (error) {
        console.error('Error fetching deleted charms:', error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
