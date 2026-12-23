import { NextRequest, NextResponse } from 'next/server';
import User from '@/app/models/User';
import { takeSlot } from '@/app/lib/loginRateLimit';
import { signInRequired } from '@/app/lib/ownership';
import { refuseWrongPassword } from '@/app/lib/passwordCheck';
import { readJsonObject } from '@/app/lib/request';
import { getActiveUser } from '@/app/lib/session';
import { toUserDetails, userDetailFields } from '@/app/lib/userAdmin';
import { checkAccountEdit } from '@/app/utils/signupRules';

const EMAIL_WINDOW_MS = 60 * 60 * 1000;
const MAX_EMAIL_CHANGES = 5;

function refuse(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ success: false, error }, { status, headers });
}

const emailTaken = () => refuse('This email is already in use.', 409);

/** True when another account signs in with this text, in any letter case. */
async function isLoginTaken(email: string, ownId: string): Promise<boolean> {
  const key = email.toLowerCase();
  // Accounts from before `usernameKey` have only `username`. Strength 2 ignores letter case.
  const other = await User.exists({
    _id: { $ne: ownId },
    $or: [{ username: email }, { usernameKey: key }, { emailKey: key }],
  }).collation({ locale: 'en', strength: 2 });
  return other !== null;
}

// The signed-in user's own details. Never the password.
export async function GET(request: NextRequest) {
  try {
    const me = await getActiveUser(request);
    if (!me) return signInRequired();

    const user = await User.findById(me.id).select(userDetailFields);
    if (!user) return signInRequired();

    return NextResponse.json({ success: true, data: toUserDetails(user) });
  } catch (error) {
    console.error('Error fetching account:', error);
    return refuse('Internal server error', 500);
  }
}

// PATCH /api/account  { name, email, phone, dateOfBirth, currentPassword? }
// A new email is a new way to sign in, so that change needs the password.
export async function PATCH(request: NextRequest) {
  try {
    const me = await getActiveUser(request);
    if (!me) return signInRequired();

    const body = await readJsonObject(request);
    if (!body) return refuse('Send the details to save.', 400);

    const user = await User.findById(me.id).select(`${userDetailFields} password`);
    if (!user) return signInRequired();

    // A field that is not in the body stays as it is.
    const current = toUserDetails(user);
    const { values, changed, errors } = checkAccountEdit({ ...current, ...body }, current);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      return NextResponse.json({ success: false, error: firstError, errors }, { status: 400 });
    }

    if (changed.includes('email')) {
      const refused = await refuseWrongPassword(me.id, body.currentPassword, user.password);
      if (refused) return refused;

      // Otherwise an account could test a long list of emails.
      if (!(await takeSlot(`email-change:${me.id}`, MAX_EMAIL_CHANGES, EMAIL_WINDOW_MS))) {
        return refuse('Too many email changes. Try again in an hour.', 429, {
          'Retry-After': String(EMAIL_WINDOW_MS / 1000),
        });
      }
      if (await isLoginTaken(values.email, me.id)) return emailTaken();
    }

    // Only the checked fields go in. Saving also updates `emailKey`.
    for (const field of changed) {
      if (field === 'dateOfBirth') {
        user.dateOfBirth = values.dateOfBirth ? new Date(`${values.dateOfBirth}T00:00:00.000Z`) : null;
      } else {
        user[field] = values[field];
      }
    }
    await user.save();

    return NextResponse.json({ success: true, data: toUserDetails(user) });
  } catch (error) {
    // Two accounts took this email at the same moment: the unique index stops the second.
    if ((error as { code?: number })?.code === 11000) return emailTaken();

    console.error('Error updating account:', error);
    return refuse('Internal server error', 500);
  }
}
