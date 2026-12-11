import { isAdmin } from '@/app/lib/jwt';
import connectToDatabase from '@/app/lib/mongodb';
import Charm from '@/app/models/Charm';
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
            return NextResponse.json({ success: false, error: 'Invalid charm ID' }, { status: 400 });
        }

        const charm = await Charm.findOneAndUpdate(
            { _id: id, deletedAt: { $ne: null } },
            { deletedAt: null },
            { new: true }
        );

        if (!charm) {
            return NextResponse.json({ success: false, error: 'Charm not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: charm });
    } catch (error) {
        console.error('Error restoring charm:', error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
