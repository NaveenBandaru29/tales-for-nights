import { isAdmin } from '@/app/lib/jwt';
import connectToDatabase from '@/app/lib/mongodb';
import Raw from '@/app/models/Raw';
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function PATCH(request: NextRequest, { params }: any) {
    try {
        if (!isAdmin(request)) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
        }

        await connectToDatabase();
        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Invalid RAW ID' }, { status: 400 });
        }

        const raw = await Raw.findOneAndUpdate(
            { _id: id, deletedAt: { $ne: null } },
            { deletedAt: null },
            { new: true }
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
