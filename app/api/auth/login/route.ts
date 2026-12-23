// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import User from '../../../models/User';
import connectToDatabase from '../../../lib/mongodb';
import { generateToken } from '../../../lib/jwt';
import {
  LOGIN_WINDOW_MS,
  clearLoginFailures,
  clientIp,
  isLoginBlocked,
  loginAttemptKeys,
  recordLoginFailure,
} from '../../../lib/loginRateLimit';
import { LoginFormData } from '../../../types';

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

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body: LoginFormData = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required' },
        { status: 400 }
      );
    }

    const keys = loginAttemptKeys(clientIp(request), username);

    // Check the limit before the lookup, so a guessed name gives nothing away.
    if (await isLoginBlocked(keys)) {
      return tooManyAttempts();
    }

    // Find user
    const user = await User.findOne({ username });

    if (!user) {
      await recordLoginFailure(keys);
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Verify password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      await recordLoginFailure(keys);
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // A correct password starts the count from zero.
    await clearLoginFailures(keys);

    // Upgrade a legacy plain-text password to a hash after a successful login.
    if (!user.password.startsWith('scrypt$')) {
      user.password = password;
      user.markModified('password');
      await user.save();
    }

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      username: user.username,
      isAdmin: user.isAdmin,
    });

    // Return user info and token. The token also goes in a cookie, so Proxy
    // can guard the admin pages on the server.
    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user._id,
          username: user.username,
          isAdmin: user.isAdmin,
        },
        token,
      },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
