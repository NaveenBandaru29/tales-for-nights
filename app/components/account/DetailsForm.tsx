'use client';

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setUser } from '@/app/store/slices/authSlice';
import { useNotify } from '@/app/context/ConfirmProvider';
import { useUpdateAccountMutation } from '@/app/hooks/mutations/useAuthMutation';
import type { UserDetails } from '@/app/types';
import { toDateText } from '@/app/utils/dateText';
import { focusFirstError } from '@/app/utils/focusFirstError';
import { checkAccountEdit, firstBirthDate, type AccountValues } from '@/app/utils/signupRules';
import Button from '../ui/Button';
import DateField from '../ui/DateField';
import PasswordField from '../ui/PasswordField';
import PhoneField from '../ui/PhoneField';
import TextField from '../ui/TextField';
import FormError from './FormError';

const toValues = ({ name, email, phone, dateOfBirth }: UserDetails): AccountValues => ({
  name,
  email,
  phone,
  dateOfBirth,
});

export default function DetailsForm({ account }: { account: UserDetails }) {
  const [form, setForm] = useState<AccountValues>(() => toValues(account));
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof AccountValues | 'password', string>>>({});
  const [serverError, setServerError] = useState('');
  const { mutateAsync: save, isPending } = useUpdateAccountMutation();
  const dispatch = useDispatch();
  const notify = useNotify();

  const edit = checkAccountEdit(form, toValues(account));
  const emailChanged = edit.changed.includes('email');

  const handleChange = (name: keyof AccountValues, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const bind = (name: keyof AccountValues) => ({ id: name, value: form[name], error: errors[name] });
  const bindText = (name: keyof AccountValues) => ({
    ...bind(name),
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => handleChange(name, event.target.value),
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Enter still submits while the button is off.
    if (isPending || edit.changed.length === 0) return;
    const formElement = event.currentTarget;
    setServerError('');

    const next: typeof errors = { ...edit.errors };
    if (emailChanged && !password) next.password = 'Type your current password.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(formElement);
      return;
    }

    try {
      const saved = await save({ ...edit.values, ...(emailChanged && { currentPassword: password }) });
      setForm(toValues(saved));
      setPassword('');

      // The menu shows the name, also on the next visit.
      const user = { id: saved.id, username: saved.username, name: saved.name, isAdmin: saved.isAdmin };
      localStorage.setItem('user', JSON.stringify(user));
      dispatch(setUser(user));
      notify('Your details are saved.');
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save your details.');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid items-start gap-x-5 gap-y-4 md:grid-cols-2">
        <TextField {...bindText('name')} label="Name" autoComplete="name" required hint="The author name on your pieces." />
        <TextField
          id="username"
          label="Username"
          value={account.username}
          readOnly
          className="bg-surface-2! text-muted!"
          hint="You sign in with this. It cannot be changed."
        />
        <TextField {...bindText('email')} label="Email" type="email" autoComplete="email" required hint="You can also sign in with this." />
        {emailChanged && (
          <PasswordField
            id="emailPassword"
            label="Current password"
            autoComplete="current-password"
            value={password}
            error={errors.password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            required
            hint="Needed to change your email."
          />
        )}
        <PhoneField {...bind('phone')} label="Phone (optional)" onChange={(value) => handleChange('phone', value)} />
        <DateField
          {...bind('dateOfBirth')}
          label="Date of birth (optional)"
          onChange={(value) => handleChange('dateOfBirth', value)}
          min={firstBirthDate}
          max={toDateText(new Date())}
          openTo="year"
        />
      </div>

      <FormError message={serverError} />
      <Button type="submit" variant="primary" disabled={isPending || edit.changed.length === 0} className="mt-6 w-full sm:w-auto sm:min-w-40">
        {isPending ? 'Saving...' : 'Save details'}
      </Button>
    </form>
  );
}
