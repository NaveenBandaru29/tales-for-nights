import { NextRequest, NextResponse } from 'next/server';
import User, { hashPassword } from '@/app/models/User';
import { signInRequired } from '@/app/lib/ownership';
import { refuseWrongPassword } from '@/app/lib/passwordCheck';
import { readJsonObject } from '@/app/lib/request';
import { getActiveUser, setSessionCookie } from '@/app/lib/session';
import { checkPassword } from '@/app/utils/signupRules';

function refuse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

// POST /api/account/password  { currentPassword, newPassword }
// Signs out every other browser and keeps this one signed in.
export async function POST(request: NextRequest) {
  try {
    const me = await getActiveUser(request);
    if (!me) return signInRequired();

    const { currentPassword, newPassword } = (await readJsonObject(request)) ?? {};
    if (typeof newPassword !== 'string') return refuse('Type a new password.', 400);
    const invalid = checkPassword(newPassword);
    if (invalid) return refuse(invalid, 400);

    const user = await User.findById(me.id).select('password');
    if (!user) return signInRequired();

    const refused = await refuseWrongPassword(me.id, currentPassword, user.password);
    if (refused) return refused;
    if (newPassword === currentPassword) {
      return refuse('Choose a password that is different from the current one.', 400);
    }

    // The old hash is part of the query, so of two changes at once only one
    // wins. The new version makes every token issued before it invalid.
    const changed = await User.findOneAndUpdate(
      { _id: me.id, isActive: { $ne: false }, password: user.password },
      { $set: { password: await hashPassword(newPassword) }, $inc: { tokenVersion: 1 } },
      { returnDocument: 'after' }
    ).select('username isAdmin tokenVersion');
    if (!changed) return refuse('The password was changed somewhere else. Sign in again.', 409);

    const response = NextResponse.json({ success: true });
    setSessionCookie(response, changed);
    return response;
  } catch (error) {
    console.error('Error changing password:', error);
    return refuse('Internal server error', 500);
  }
}
