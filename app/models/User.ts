// models/User.ts
import mongoose, { Schema, Document } from 'mongoose';
import { dropStaleModel } from '../lib/staleModel';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: string,
  keylen: number
) => Promise<Buffer>;

const HASH_PREFIX = 'scrypt';
const KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, KEY_LENGTH);
  return `${HASH_PREFIX}$${salt}$${key.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  // Older records kept the password as plain text. Accept them once; the login
  // route re-hashes the value after a successful check.
  if (!stored.startsWith(`${HASH_PREFIX}$`)) {
    return password === stored;
  }

  const [, salt, hash] = stored.split('$');
  if (!salt || !hash) return false;

  const key = await scrypt(password, salt, KEY_LENGTH);
  const expected = Buffer.from(hash, 'hex');
  return key.length === expected.length && timingSafeEqual(key, expected);
}

/**
 * Take as long as a real check, for a name without an account. Otherwise a fast
 * answer tells which names exist.
 */
export async function spendPasswordCheck(password: string): Promise<void> {
  await scrypt(password, 'no-such-account', KEY_LENGTH);
}

export interface IUser extends Document {
  username: string;
  password: string;
  isAdmin: boolean;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: Date | null;
  isActive: boolean;
  tokenVersion: number;
  responsesSeenAt: Date | null;
  usernameKey?: string;
  emailKey?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    // Display name, shown as the author on new pieces.
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    dateOfBirth: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    // A bump makes every token issued before it invalid.
    tokenVersion: { type: Number, default: 0 },
    // When they last opened "Reader responses" on the dashboard. Later ones are new.
    responsesSeenAt: { type: Date, default: null },
    // Lowercase copies for login and uniqueness. They have no default, so the
    // sparse index skips accounts without one.
    usernameKey: { type: String, unique: true, sparse: true },
    emailKey: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

// Keep the lowercase login keys in step with the names they come from.
UserSchema.pre<IUser>('save', function () {
  if (this.isModified('username')) {
    this.usernameKey = this.username.toLowerCase();
  }
  if (this.isModified('email')) {
    this.emailKey = this.email ? this.email.toLowerCase() : undefined;
  }
});

// Hash the password before saving
UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await hashPassword(this.password);
});

// Method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return verifyPassword(candidatePassword, this.password);
};

// Check if the model already exists to prevent overwriting during hot reloads
dropStaleModel('User');

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
