'use client';

import { useState } from 'react';
import { useNotify } from '@/app/context/ConfirmProvider';
import { useChangePasswordMutation } from '@/app/hooks/mutations/useAuthMutation';
import { focusFirstError } from '@/app/utils/focusFirstError';
import { checkPassword } from '@/app/utils/signupRules';
import Button from '../ui/Button';
import PasswordField from '../ui/PasswordField';
import FormError from './FormError';

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
type FormValues = typeof emptyForm;

export default function PasswordForm({ username }: { username: string }) {
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [serverError, setServerError] = useState('');
  const { mutateAsync: changePassword, isPending } = useChangePasswordMutation();
  const notify = useNotify();

  const bind = (name: keyof FormValues) => ({
    id: name,
    value: form[name],
    error: errors[name],
    required: true,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const formElement = event.currentTarget;
    setServerError('');

    const { currentPassword, newPassword, confirmPassword } = form;
    const next: typeof errors = {};
    if (!currentPassword) next.currentPassword = 'Type your current password.';
    const invalid = checkPassword(newPassword);
    if (invalid) next.newPassword = invalid;
    else if (newPassword === currentPassword) next.newPassword = 'Choose a different password.';
    if (confirmPassword !== newPassword) next.confirmPassword = 'The two passwords are not the same.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(formElement);
      return;
    }

    try {
      await changePassword({ currentPassword, newPassword });
      setForm(emptyForm);
      notify('Your password is changed.');
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not change the password.');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Tells a password manager which saved login to update. */}
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      <div className="grid items-start gap-x-5 gap-y-4 md:grid-cols-2">
        <PasswordField {...bind('currentPassword')} label="Current password" autoComplete="current-password" />
        <div aria-hidden="true" className="hidden md:block" />
        <PasswordField {...bind('newPassword')} label="New password" autoComplete="new-password" hint="At least 8 characters." />
        <PasswordField {...bind('confirmPassword')} label="Confirm new password" autoComplete="new-password" />
      </div>

      <FormError message={serverError} />
      <Button type="submit" variant="primary" disabled={isPending} className="mt-6 w-full sm:w-auto sm:min-w-40">
        {isPending ? 'Changing...' : 'Change password'}
      </Button>
    </form>
  );
}
