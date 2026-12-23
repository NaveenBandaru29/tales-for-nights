// The rules for account fields, shared by the signup and account forms and their API routes.

import { isDateText } from './dateText';

/** What the owner of an account can change later. */
export interface AccountValues {
  name: string;
  email: string;
  phone: string;
  /** `YYYY-MM-DD`, or empty. */
  dateOfBirth: string;
}

export interface SignupValues extends AccountValues {
  username: string;
  password: string;
}

type Body<Values> = Partial<Record<keyof Values, unknown>>;
type Errors<Values> = Partial<Record<keyof Values, string>>;

export type SignupErrors = Errors<SignupValues>;
export type AccountErrors = Errors<AccountValues>;

export const firstBirthDate = '1900-01-01';

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

function isPastDate(value: string): boolean {
  return isDateText(value) && value >= firstBirthDate && value <= new Date().toISOString().slice(0, 10);
}

/** The error for a new password, or undefined when it is fine. */
export function checkPassword(password: string): string | undefined {
  return password.length < 8 || password.length > 72 ? 'Use 8 to 72 characters.' : undefined;
}

function checkAccountValues(body: Body<AccountValues>): { values: AccountValues; errors: AccountErrors } {
  const values: AccountValues = {
    name: text(body.name),
    email: text(body.email),
    phone: text(body.phone),
    dateOfBirth: text(body.dateOfBirth),
  };
  const errors: AccountErrors = {};

  if (!values.name || values.name.length > 50) {
    errors.name = 'Write a name of 1 to 50 characters.';
  }
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Write a valid email.';
  }
  if (values.phone && !/^\+?\d{7,15}$/.test(values.phone)) {
    errors.phone = 'Use 7 to 15 digits, with + at the start if you like.';
  }
  if (values.dateOfBirth && !isPastDate(values.dateOfBirth)) {
    errors.dateOfBirth = 'Choose a past date from 1900 on.';
  }

  return { values, errors };
}

/** Trim the fields (never the password) and check each one. */
export function checkSignup(body: Body<SignupValues>): { values: SignupValues; errors: SignupErrors } {
  const account = checkAccountValues(body);
  const values: SignupValues = {
    username: text(body.username),
    password: typeof body.password === 'string' ? body.password : '',
    ...account.values,
  };
  const errors: SignupErrors = {};

  if (!/^[a-z0-9_-]{3,30}$/i.test(values.username)) {
    errors.username = 'Use 3 to 30 letters, numbers, _ or -.';
  }
  const passwordError = checkPassword(values.password);
  if (passwordError) errors.password = passwordError;

  return { values, errors: { ...errors, ...account.errors } };
}

/**
 * Check an edit of an account. A field that stays as it was is always fine:
 * accounts from before signup may have no name or email.
 */
export function checkAccountEdit(body: Body<AccountValues>, current: AccountValues) {
  const { values, errors } = checkAccountValues(body);
  const changed = (Object.keys(values) as (keyof AccountValues)[]).filter(
    (field) => values[field] !== current[field]
  );
  const changedErrors: AccountErrors = {};
  for (const field of changed) {
    if (errors[field]) changedErrors[field] = errors[field];
  }

  return { values, changed, errors: changedErrors };
}
