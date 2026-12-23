import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import User from '@/app/models/User';
import { getActiveUser } from '@/app/lib/session';
import {
  activeAdminFilter,
  adminRequired,
  isUserAction,
  managedUserFields,
  toManagedUser,
  toUserDetails,
  userChanges,
  userDetailFields,
} from '@/app/lib/userAdmin';

function refuse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

const lastAdmin = () => refuse('Cannot remove the last active admin.', 409);

// Admin only: what one account gave at signup. Never the password.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getActiveUser(request);
    if (!admin?.isAdmin) return adminRequired(admin);

    const { id } = await params;
    if (!mongoose.isObjectIdOrHexString(id)) return refuse('Invalid user ID.', 400);

    const user = await User.findById(id).select(userDetailFields);
    if (!user) return refuse('User not found.', 404);

    return NextResponse.json({ success: true, data: toUserDetails(user) });
  } catch (error) {
    console.error('Error fetching user:', error);
    return refuse('Internal server error', 500);
  }
}

// Admin only: one action per call. There is no delete.
// PATCH /api/users/:id  { action: 'deactivate' | 'reactivate' | 'promote' | 'demote' }
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getActiveUser(request);
    if (!admin?.isAdmin) return adminRequired(admin);

    const { id } = await params;
    if (!mongoose.isObjectIdOrHexString(id)) return refuse('Invalid user ID.', 400);

    const body = await request.json().catch(() => null);
    const action: unknown = body?.action;
    if (!isUserAction(action)) {
      return refuse('Use the action deactivate, reactivate, promote or demote.', 400);
    }

    const target = await User.findById(id).select(managedUserFields);
    if (!target) return refuse('User not found.', 404);

    if (action === 'deactivate' && target._id.toString() === admin.id) {
      return refuse('You cannot deactivate your own account.', 409);
    }

    const { from, update, undo } = userChanges[action];
    const removesActiveAdmin = Boolean(undo) && target.isAdmin && target.isActive !== false;

    if (removesActiveAdmin && (await User.countDocuments(activeAdminFilter)) <= 1) return lastAdmin();

    // `from` is part of the query, so a repeated click changes nothing twice.
    const changed = await User.findOneAndUpdate({ _id: id, ...from }, update, { returnDocument: 'after' }).select(
      managedUserFields
    );

    // Two admins can remove each other at the same moment and both pass the
    // check above. Count again, and take this change back if nobody is left.
    if (changed && undo && removesActiveAdmin && (await User.countDocuments(activeAdminFilter)) === 0) {
      await User.updateOne({ _id: id }, undo);
      return lastAdmin();
    }

    return NextResponse.json({ success: true, data: toManagedUser(changed ?? target) });
  } catch (error) {
    console.error('Error updating user:', error);
    return refuse('Internal server error', 500);
  }
}
