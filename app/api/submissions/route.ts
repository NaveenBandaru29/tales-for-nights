import { NextRequest, NextResponse } from 'next/server';
import Submission, { SubmissionKind } from '@/app/models/Submission';
import connectToDatabase from '@/app/lib/mongodb';
import { isAdmin } from '@/app/lib/jwt';
import { notifyAdminOfSubmission } from '@/app/lib/notifyAdmin';
import { plainText } from '@/app/utils/plainText';

const KINDS: SubmissionKind[] = ['tale', 'raw', 'charm'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY_MS = 24 * 60 * 60 * 1000;
const DAILY_LIMIT = 3;

// Admin only: the review queue, newest first.
export async function GET(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10)
    );

    const filter = { status: 'pending' };
    const [submissions, total] = await Promise.all([
      Submission.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Submission.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: submissions,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Public route: anyone can send a piece. No account needed.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const kind = String(body.kind || '').trim() as SubmissionKind;
    const authorName = String(body.authorName || '').trim();
    const authorEmail = String(body.authorEmail || '').trim().toLowerCase();
    const title = String(body.title || '').trim();
    const description = String(body.description || '').trim();
    const rawContent = String(body.content || '');
    const tags = Array.isArray(body.tags)
      ? body.tags.map((tag: unknown) => String(tag).trim()).filter(Boolean).slice(0, 6)
      : [];
    const rightsAccepted = body.rightsAccepted === true;

    if (!KINDS.includes(kind)) {
      return NextResponse.json(
        { success: false, error: 'Choose tale, raw or charm.' },
        { status: 400 }
      );
    }

    if (!authorName) {
      return NextResponse.json({ success: false, error: 'Your name is required.' }, { status: 400 });
    }

    if (!EMAIL_PATTERN.test(authorEmail)) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid email.' },
        { status: 400 }
      );
    }

    // The rights line is required on the server too, not only in the form.
    if (!rightsAccepted) {
      return NextResponse.json(
        { success: false, error: 'You must confirm the rights line.' },
        { status: 400 }
      );
    }

    if (!plainText(rawContent)) {
      return NextResponse.json({ success: false, error: 'The piece is empty.' }, { status: 400 });
    }

    if (!title && kind !== 'charm') {
      return NextResponse.json({ success: false, error: 'A title is required.' }, { status: 400 });
    }

    await connectToDatabase();

    // Three pieces per email in any 24 hours.
    const recentCount = await Submission.countDocuments({
      authorEmail,
      createdAt: { $gte: new Date(Date.now() - DAY_MS) },
    });

    if (recentCount >= DAILY_LIMIT) {
      return NextResponse.json(
        { success: false, error: 'You can send 3 pieces a day. Please come back tomorrow.' },
        { status: 429 }
      );
    }

    const submission = await Submission.create({
      kind,
      authorName,
      authorEmail,
      title: title || undefined,
      description: description || undefined,
      content: rawContent,
      tags,
      rightsAccepted,
      status: 'pending',
    });

    notifyAdminOfSubmission(request, {
      kind,
      authorName,
      authorEmail,
      title: submission.title,
      preview: plainText(rawContent).slice(0, 300),
    });

    return NextResponse.json(
      { success: true, data: { id: submission._id, status: submission.status } },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating submission:', error);
    return NextResponse.json(
      { success: false, error: 'Could not send your piece. Please try again.' },
      { status: 500 }
    );
  }
}
