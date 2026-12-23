// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import User, { spendPasswordCheck } from '../../../models/User';
import connectToDatabase from '../../../lib/mongodb';
import { readJsonObject } from '../../../lib/request';
import { refuseForeignChange, setSessionCookie } from '../../../lib/session';
import {
  LOGIN_WINDOW_MS,
  MAX_LOGIN_FAILURES,
  accountAttemptKey,
  clearLoginFailures,
  clientIp,
  loginAttemptKeys,
  releaseSlot,
  takeSlot,
} from '../../../lib/loginRateLimit';

// Longer than any name or password an account can have.
const MAX_INPUT = 1000;

const takeLoginSlot = (key: string) => takeSlot(key, MAX_LOGIN_FAILURES, LOGIN_WINDOW_MS);

function tooManyAttempts() {
  return NextResponse.json(
    {
      success: false,
      error: `Too many attempts. Try again in ${LOGIN_WINDOW_MS / 60000} minutes.`,
    },
    {
      status: 429,
      headers: { 'Retry-After': String(LOGIN_WINDOW_MS / 1000) },
    }
  );
}

function wrongCredentials() {
  return NextResponse.json(
    { success: false, error: 'Wrong username/email or password' },
    { status: 401 }
  );
}

// The exact username goes first: it always finds the account it did before,
// also for accounts that have no `usernameKey` yet.
async function findByLogin(login: string) {
  const key = login.trim().toLowerCase();

  return (
    (await User.findOne({ username: login })) ??
    (await User.findOne({ usernameKey: key })) ??
    (await User.findOne({ emailKey: key }))
  );
}

export async function POST(request: NextRequest) {
  const refused = refuseForeignChange(request);
  if (refused) return refused;

  try {
    const { username, password } = (await readJsonObject(request)) ?? {};

    // `username` holds whatever was typed: the username or the email.
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return NextResponse.json(
        { success: false, error: 'Username or email and password are required' },
        { status: 400 }
      );
    }

    if (username.length > MAX_INPUT || password.length > MAX_INPUT) return wrongCredentials();

    await connectToDatabase();
    const [ipKey, nameKey] = loginAttemptKeys(clientIp(request), username);

    // Check the limit before the lookup, so a guessed name gives nothing away.
    if (!(await takeLoginSlot(ipKey))) return tooManyAttempts();
    if (!(await takeLoginSlot(nameKey))) {
      // No password was tried, so this is not a miss for the address.
      await releaseSlot(ipKey);
      return tooManyAttempts();
    }

    // Find user
    const user = await findByLogin(username);

    if (!user) {
      await spendPasswordCheck(password);
      return wrongCredentials();
    }

    const accountKey = accountAttemptKey(user._id.toString());
    if (!(await takeLoginSlot(accountKey))) {
      await releaseSlot(ipKey);
      return tooManyAttempts();
    }

    // Verify password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) return wrongCredentials();

    // A correct password starts the count for this account from zero. The address
    // only gets this try back: signing in to one account must not allow more
    // guesses at others.
    await Promise.all([clearLoginFailures([nameKey, accountKey]), releaseSlot(ipKey)]);

    // Say this only after the password matched, so guessing a name does not
    // reveal that its account is deactivated.
    if (user.isActive === false) {
      return NextResponse.json(
        { success: false, error: 'This account is deactivated. Contact the admin.' },
        { status: 403 }
      );
    }

    // Upgrade a legacy plain-text password to a hash after a successful login.
    if (!user.password.startsWith('scrypt$')) {
      user.password = password;
      user.markModified('password');
      await user.save();
    }

    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user._id,
          username: user.username,
          name: user.name ?? '',
          isAdmin: user.isAdmin,
        },
      },
    });

    setSessionCookie(response, user);

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
