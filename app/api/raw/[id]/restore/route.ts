import { getActiveUser } from '@/app/lib/session';
import { restorableFilter, signInRequired } from '@/app/lib/ownership';
import connectToDatabase from '@/app/lib/mongodb';
import Raw from '@/app/models/Raw';
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await getActiveUser(request);
        if (!user) return signInRequired();

        await connectToDatabase();
        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Invalid RAW ID' }, { status: 400 });
        }

        const raw = await Raw.findOneAndUpdate(
            { _id: id, deletedAt: { $ne: null }, ...restorableFilter(user) },
            { $set: { deletedAt: null }, $unset: { deletedByAdmin: 1 } },
            { returnDocument: 'after' }
        );

        if (!raw) {
            return NextResponse.json({ success: false, error: 'RAW not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: raw });
    } catch (error) {
        console.error('Error restoring RAW:', error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
