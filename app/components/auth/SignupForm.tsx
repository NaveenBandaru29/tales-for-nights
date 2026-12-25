'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Snackbar } from '@mui/material';
import { useRegisterMutation } from '@/app/hooks/mutations/useAuthMutation';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { checkSignup, firstBirthDate, type SignupValues } from '@/app/utils/signupRules';
import { toDateText } from '@/app/utils/dateText';
import { currentReturnPath, withReturnPath } from '@/app/utils/returnPath';
import { focusFirstError } from '@/app/utils/focusFirstError';
import Button from '../ui/Button';
import DateField from '../ui/DateField';
import PasswordField from '../ui/PasswordField';
import PhoneField from '../ui/PhoneField';
import TextField from '../ui/TextField';

type FormValues = SignupValues & { confirmPassword: string };

const emptyForm: FormValues = {
  username: '',
  name: '',
  password: '',
  confirmPassword: '',
  email: '',
  phone: '',
  dateOfBirth: '',
};

export default function SignupForm() {
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [serverError, setServerError] = useState('');
  const { mutateAsync: register, isPending } = useRegisterMutation();
  const { user } = useCurrentUser();
  const router = useRouter();

  // Someone who is already signed in has no use for this page.
  useEffect(() => {
    if (user) router.replace(currentReturnPath() ?? '/dashboard');
  }, [user, router]);

  const handleChange = (name: keyof FormValues, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // What every field needs: its id, value, error and change handler.
  const bind = (name: keyof FormValues) => ({ id: name, value: form[name], error: errors[name] });
  const bindText = (name: keyof FormValues) => ({
    ...bind(name),
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => handleChange(name, event.target.value),
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setServerError('');

    const { values, errors: found } = checkSignup(form);
    const next: typeof errors = { ...found };
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'The two passwords are not the same.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(formElement);
      return;
    }

    try {
      await register(values);
      router.push(withReturnPath('/login?registered=1', currentReturnPath()));
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not create the account.');
    }
  };

  return (
    <div className="surface w-full p-5 sm:p-6">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid items-start gap-x-5 gap-y-4 md:grid-cols-2">
          <TextField {...bindText('username')} label="Username" autoComplete="username" required hint="You sign in with this." />
          <TextField {...bindText('name')} label="Name" autoComplete="name" required hint="The author name on your pieces." />
          <PasswordField {...bindText('password')} label="Password" autoComplete="new-password" required hint="At least 8 characters." />
          <PasswordField {...bindText('confirmPassword')} label="Confirm password" autoComplete="new-password" required />
          <TextField {...bindText('email')} label="Email" type="email" autoComplete="email" required hint="You can also sign in with this." />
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

        <div className="mt-6 flex flex-col items-center gap-5 md:flex-row-reverse md:justify-between">
          <Button type="submit" disabled={isPending} variant="primary" className="w-full md:w-auto md:min-w-48">
            {isPending ? 'Creating...' : 'Create account'}
          </Button>
          <p className="text-sm text-muted">
            Already have an account?{' '}
            <Link href="/login" className="text-brass underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </form>

      <Snackbar
        open={Boolean(serverError)}
        autoHideDuration={6000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setServerError('');
        }}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="error" variant="filled" onClose={() => setServerError('')}>
          {serverError}
        </Alert>
      </Snackbar>
    </div>
  );
}
