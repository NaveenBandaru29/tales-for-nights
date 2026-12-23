// lib/userAdmin.ts
import { NextResponse } from 'next/server';
import type { ManagedUser, UserAction, UserDetails } from '../types';
import type { ActiveUser } from './session';

type Filter = Record<string, unknown>;

/** Accounts from before `isActive` have no value and count as active. */
const active: Filter = { isActive: { $ne: false } };

export const activeAdminFilter: Filter = { isAdmin: true, ...active };

/** The `status` a list can ask for. */
export const statusFilters: Record<string, Filter> = {
  active,
  deactivated: { isActive: false },
};

/** The only fields a list of users reads. The password is never one of them. */
export const managedUserFields = 'username name isAdmin isActive createdAt';

/** The same, plus the private fields only the details of one user show. */
export const userDetailFields = `${managedUserFields} email phone dateOfBirth`;

export interface UserRecord {
  _id: unknown;
  username: string;
  name?: string;
  isAdmin?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  email?: string;
  phone?: string;
  dateOfBirth?: Date | null;
}

export function toManagedUser(user: UserRecord): ManagedUser {
  return {
    id: String(user._id),
    username: user.username,
    name: user.name ?? '',
    isAdmin: Boolean(user.isAdmin),
    isActive: user.isActive !== false,
    createdAt: user.createdAt ? user.createdAt.toISOString() : null,
  };
}

export function toUserDetails(user: UserRecord): UserDetails {
  return {
    ...toManagedUser(user),
    email: user.email ?? '',
    phone: user.phone ?? '',
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().slice(0, 10) : '',
  };
}

interface UserChange {
  /** Matches an account the action still has work to do on. */
  from: Filter;
  update: Filter;
  /** Puts the account back when the change left the site without an admin. */
  undo?: Filter;
}

// Taking access away also bumps `tokenVersion`, so tokens already handed out
// stop working at once.
export const userChanges: Record<UserAction, UserChange> = {
  deactivate: {
    from: active,
    update: { $set: { isActive: false }, $inc: { tokenVersion: 1 } },
    undo: { $set: { isActive: true } },
  },
  reactivate: {
    from: { isActive: false },
    update: { $set: { isActive: true } },
  },
  promote: {
    from: { isAdmin: { $ne: true } },
    update: { $set: { isAdmin: true } },
  },
  demote: {
    from: { isAdmin: true },
    update: { $set: { isAdmin: false }, $inc: { tokenVersion: 1 } },
    undo: { $set: { isAdmin: true } },
  },
};

export function isUserAction(value: unknown): value is UserAction {
  return typeof value === 'string' && Object.hasOwn(userChanges, value);
}

/** 401 for a guest, 403 for a member. */
export function adminRequired(user: ActiveUser | null) {
  return user
    ? NextResponse.json({ success: false, error: 'Only an admin can manage users.' }, { status: 403 })
    : NextResponse.json({ success: false, error: 'Please sign in first.' }, { status: 401 });
}
