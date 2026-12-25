import { getActiveUser } from '@/app/lib/session';
import { deletedFields, manageableFilter, signInRequired } from '@/app/lib/ownership';
import { readPiece } from '@/app/lib/pieceInput';
import { withReactions } from '@/app/lib/reactions';
import { readableFilter, visiblePieces } from '@/app/lib/visibility';
import connectToDatabase from '@/app/lib/mongodb';
import Charm from '@/app/models/Charm';
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

// GET - Get a single RAW by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await connectToDatabase();

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Invalid charm ID' }, { status: 400 });
        }
        const user = await getActiveUser(request);
        // Readers cannot open a draft or a piece dated in the future, even by ID.
        const charm = await Charm.findOne({ _id: id, deletedAt: null, ...readableFilter(user) }).lean();

        if (!charm) {
            return NextResponse.json(
                { success: false, error: 'Charm not found' },
                { status: 404 }
            );
        }

        const [data] = await withReactions(user, 'charm', await visiblePieces(user, [charm]));
        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error('Error fetching RAW:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT - Update a RAW (admin or owner)
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await getActiveUser(request);
        if (!user) return signInRequired();

        await connectToDatabase();

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Invalid charm ID' }, { status: 400 });
        }
        const input = await readPiece(request, ['content']);
        if (input.error !== undefined) {
            return NextResponse.json({ success: false, error: input.error }, { status: 400 });
        }
        const { content, pinned, tags } = input.piece;

        if (!content) {
            return NextResponse.json(
                { success: false, error: 'Content is required' },
                { status: 400 }
            );
        }

        const updatedCharm = await Charm.findOneAndUpdate(
            { _id: id, deletedAt: null, ...manageableFilter(user) },
            // Only an admin may pin; an owner's edit keeps the old value.
            { content, tags, ...(user.isAdmin ? { pinned } : {}) },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedCharm) {
            return NextResponse.json(
                { success: false, error: 'Charm not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, data: updatedCharm });
    } catch (error) {
        console.error('Error updating RAW:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE - Delete a RAW (admin or owner)
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await getActiveUser(request);
        if (!user) return signInRequired();

        await connectToDatabase();

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, error: 'Invalid charm ID' }, { status: 400 });
        }
        const charm = await Charm.findOneAndUpdate(
            { _id: id, deletedAt: null, ...manageableFilter(user) },
            deletedFields(user),
            { returnDocument: 'after' }
        );

        if (!charm) {
            return NextResponse.json(
                { success: false, error: 'Charm not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, data: { id } });
    } catch (error) {
        console.error('Error deleting RAW:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}