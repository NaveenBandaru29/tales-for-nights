import { getActiveUser } from '@/app/lib/session';
import { manageableFilter, signInRequired } from '@/app/lib/ownership';
import connectToDatabase from '@/app/lib/mongodb';
import Raw from '@/app/models/Raw';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const user = await getActiveUser(request);
        if (!user) return signInRequired();

        await connectToDatabase();
        const raws = await Raw.find({ deletedAt: { $ne: null }, ...manageableFilter(user) }).sort({ deletedAt: -1 });

        return NextResponse.json({ success: true, data: raws });
    } catch (error) {
        console.error('Error fetching deleted RAWs:', error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
