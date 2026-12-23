// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import User from '../../../models/User';
import connectToDatabase from '../../../lib/mongodb';
import { clientIp, releaseSlot, takeSlot } from '../../../lib/loginRateLimit';
import { readJsonObject } from '../../../lib/request';
import { refuseForeignChange } from '../../../lib/session';
import { checkSignup, type SignupValues } from '../../../utils/signupRules';

const SIGNUP_WINDOW_MS = 60 * 60 * 1000;
const MAX_SIGNUPS = 5;
const FIRST_ACCOUNT_KEY = 'signup:first-account';

function conflict(field: 'username' | 'email') {
  return NextResponse.json(
    {
      success: false,
      error: field === 'email' ? 'This email is already in use.' : 'This username is already taken.',
    },
    { status: 409 }
  );
}

const toBirthDate = (day: string) => (day ? new Date(`${day}T00:00:00.000Z`) : null);

/** The first account on an empty database is the admin. */
async function createFirstAccount(body: Partial<Record<keyof SignupValues, unknown>>) {
  const { username, password } = body;
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return NextResponse.json(
      { success: false, error: 'Username and password are required' },
      { status: 400 }
    );
  }

  // Only the username and password are needed here. Keep the rest when it is valid.
  const { values, errors } = checkSignup(body);
  if (errors.password) {
    return NextResponse.json({ success: false, error: errors.password, errors }, { status: 400 });
  }

  // Two signups at the same moment must not both become the admin.
  if (!(await takeSlot(FIRST_ACCOUNT_KEY, 1, 60 * 1000))) {
    return NextResponse.json(
      { success: false, error: 'The first account is being made. Try again in a minute.' },
      { status: 409 }
    );
  }

  const user = new User({
    username,
    password,
    name: errors.name ? '' : values.name,
    email: errors.email ? '' : values.email,
    phone: errors.phone ? '' : values.phone,
    dateOfBirth: errors.dateOfBirth ? null : toBirthDate(values.dateOfBirth),
    isAdmin: true,
  });
  try {
    await user.save();
  } catch (error) {
    await releaseSlot(FIRST_ACCOUNT_KEY);
    throw error;
  }

  return NextResponse.json({
    success: true,
    data: {
      id: user._id,
      username: user.username,
      name: user.name,
      isAdmin: user.isAdmin,
    },
  }, { status: 201 });
}

/** Which of the two login names is taken, in any letter case. */
async function findTaken(username: string, email: string): Promise<'username' | 'email' | null> {
  const names = email ? [username, email] : [username];
  // Accounts from before `usernameKey` have only `username`, so compare that
  // too. Strength 2 ignores letter case.
  const byName = await User.findOne({ username: { $in: names } })
    .collation({ locale: 'en', strength: 2 })
    .select('username');
  if (byName) {
    return byName.username.toLowerCase() === username.toLowerCase() ? 'username' : 'email';
  }
  if (await User.exists({ usernameKey: username.toLowerCase() })) return 'username';
  if (email && (await User.exists({ emailKey: email.toLowerCase() }))) return 'email';

  return null;
}

export async function POST(request: NextRequest) {
  const refused = refuseForeignChange(request);
  if (refused) return refused;

  try {
    const body = (await readJsonObject(request)) ?? {};
    await connectToDatabase();

    if ((await User.countDocuments({})) === 0) {
      return await createFirstAccount(body);
    }

    const { values, errors } = checkSignup(body);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      return NextResponse.json({ success: false, error: firstError, errors }, { status: 400 });
    }

    // Count every complete try, so a script can neither make accounts in bulk
    // nor test a long list of names.
    if (!(await takeSlot(`signup:${clientIp(request)}`, MAX_SIGNUPS, SIGNUP_WINDOW_MS))) {
      return NextResponse.json(
        { success: false, error: 'Too many signups from here. Try again in an hour.' },
        { status: 429, headers: { 'Retry-After': String(SIGNUP_WINDOW_MS / 1000) } }
      );
    }

    const taken = await findTaken(values.username, values.email);
    if (taken) return conflict(taken);

    // Only the checked fields go in; the role and status never come from the body.
    const user = new User({
      ...values,
      dateOfBirth: toBirthDate(values.dateOfBirth),
      isAdmin: false,
      isActive: true,
      tokenVersion: 0,
    });
    await user.save();

    return NextResponse.json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        name: user.name,
        isAdmin: user.isAdmin,
      },
    }, { status: 201 });
  } catch (error) {
    // Two signups at the same moment: the unique index stops the second one.
    const duplicate = error as { code?: number; keyPattern?: Record<string, unknown> };
    if (duplicate?.code === 11000) {
      return conflict(duplicate.keyPattern?.emailKey ? 'email' : 'username');
    }

    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
