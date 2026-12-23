import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Submission from '@/app/models/Submission';
import Tale from '@/app/models/Tale';
import Raw from '@/app/models/Raw';
import Charm from '@/app/models/Charm';
import connectToDatabase from '@/app/lib/mongodb';
import { readJsonObject } from '@/app/lib/request';
import { getActiveUser } from '@/app/lib/session';
import { notifyAuthorOfReview } from '@/app/lib/notifyAuthor';
import { plainText } from '@/app/utils/plainText';

type PublishStatus = 'published' | 'draft';

// Read a date-only value from the admin form as the start of that day (UTC).
function parsePublishAt(value: unknown): Date | null {
  const text = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;

  const date = new Date(`${text}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

// Admin only: approve (and publish) or reject one pending piece.
// POST /api/submissions/:id/review
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getActiveUser(request);
    if (!admin?.isAdmin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid piece ID' }, { status: 400 });
    }

    await connectToDatabase();

    const body = (await readJsonObject(request)) ?? {};
    const action = String(body.action || '').trim();
    const reviewNote = String(body.reviewNote || '').trim().slice(0, 1000) || null;

    if (action !== 'approve' && action !== 'reject') {
      return NextResponse.json(
        { success: false, error: 'Use the action approve or reject.' },
        { status: 400 }
      );
    }

    // Reject: keep the words, mark them as read and closed.
    if (action === 'reject') {
      const submission = await Submission.findOneAndUpdate(
        { _id: id, status: 'pending' },
        { $set: { status: 'rejected', reviewedAt: new Date(), reviewNote } },
        { returnDocument: 'after' }
      );

      if (!submission) {
        return NextResponse.json(
          { success: false, error: 'This piece is not waiting for review.' },
          { status: 409 }
        );
      }

      notifyAuthorOfReview(
        request,
        {
          kind: submission.kind,
          authorName: submission.authorName,
          authorEmail: submission.authorEmail,
          title: submission.title,
          reviewNote: submission.reviewNote,
        },
        { action: 'rejected' }
      );

      return NextResponse.json({ success: true, data: { submission } });
    }

    // Approve: choose "publish now" or "draft with a date".
    const publishNow = body.publishNow === true;
    let publishAt: Date | null = null;

    if (!publishNow) {
      publishAt = parsePublishAt(body.publishAt);
      if (!publishAt) {
        return NextResponse.json(
          { success: false, error: 'Choose a publish date for the draft.' },
          { status: 400 }
        );
      }
      if (publishAt.getTime() < startOfToday().getTime()) {
        return NextResponse.json(
          { success: false, error: 'Choose today or a later date.' },
          { status: 400 }
        );
      }
    }

    const status: PublishStatus = publishNow ? 'published' : 'draft';

    // Claim the piece first, so a double click cannot publish it twice.
    const claimed = await Submission.findOneAndUpdate(
      { _id: id, status: 'pending' },
      {
        $set: {
          status: 'approved',
          reviewedAt: new Date(),
          reviewNote,
        },
      },
      { returnDocument: 'after' }
    );

    if (!claimed) {
      return NextResponse.json(
        { success: false, error: 'This piece is not waiting for review.' },
        { status: 409 }
      );
    }

    const shared = {
      content: claimed.content,
      tags: claimed.tags || [],
      // The guest keeps the credit; the admin who approves owns the piece.
      author: claimed.authorName,
      authorId: admin.id,
      submissionId: String(claimed._id),
      status,
      publishAt,
    };

    let published;
    try {
      if (claimed.kind === 'tale') {
        const description =
          claimed.description?.trim() || plainText(claimed.content).slice(0, 180);

        published = await Tale.create({
          ...shared,
          title: claimed.title?.trim() || 'Untitled tale',
          description: description || claimed.title?.trim() || 'A tale sent by a reader.',
        });
      } else if (claimed.kind === 'raw') {
        published = await Raw.create(shared);
      } else {
        published = await Charm.create(shared);
      }
    } catch (error) {
      // Put the piece back in the queue if the content could not be saved.
      await Submission.updateOne(
        { _id: id },
        { $set: { status: 'pending', reviewedAt: null, publishedId: null } }
      );
      throw error;
    }

    const publishedId = String(published._id);
    const submission = await Submission.findByIdAndUpdate(
      id,
      { $set: { publishedId } },
      { returnDocument: 'after' }
    );

    notifyAuthorOfReview(
      request,
      {
        kind: claimed.kind,
        authorName: claimed.authorName,
        authorEmail: claimed.authorEmail,
        title: claimed.title,
        reviewNote,
      },
      publishAt
        ? { action: 'scheduled', publishAt }
        : { action: 'published', publishedId }
    );

    return NextResponse.json({
      success: true,
      data: { submission, publishedId, status },
    });
  } catch (error) {
    console.error('Error reviewing submission:', error);
    return NextResponse.json(
      { success: false, error: 'Could not save the review. Please try again.' },
      { status: 500 }
    );
  }
}
