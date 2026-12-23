import { getActiveUser } from '@/app/lib/session';
import { newPieceFields, signInRequired } from '@/app/lib/ownership';
import { getCharmsPage } from '@/app/lib/pieces';
import { readPiece } from '@/app/lib/pieceInput';
import { readPaging, readSearch } from '@/app/lib/request';
import connectToDatabase from '@/app/lib/mongodb';
import Charm from '@/app/models/Charm'
import { NextRequest, NextResponse } from 'next/server';


// GET - Get all Charm with pagination and search
export async function GET(request: NextRequest) {
    try {
        const user = await getActiveUser(request);
        const searchParams = request.nextUrl.searchParams;
        const mine = searchParams.get('mine') === '1';
        if (mine && !user) return signInRequired();

        const result = await getCharmsPage(user, {
            ...readPaging(searchParams),
            mine,
            search: readSearch(searchParams),
        });

        return NextResponse.json({ success: true, ...result });
    } catch (error) {
        console.error('Error fetching charms:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST - Create a new charm (any signed-in user)
export async function POST(request: NextRequest) {
    try {
        const user = await getActiveUser(request);
        if (!user) return signInRequired();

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

        await connectToDatabase();
        const newCharm = await Charm.create({
            content,
            tags,
            // Only an admin may pin.
            pinned: user.isAdmin && pinned === true,
            ...newPieceFields(user),
        });

        return NextResponse.json({ success: true, data: newCharm }, { status: 201 });
    } catch (error) {
        console.error('Error creating Charm:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}