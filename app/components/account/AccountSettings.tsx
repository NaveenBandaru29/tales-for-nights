'use client';

import { useAccountQuery } from '@/app/hooks/queries/useAccountQuery';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import LoadError from '@/app/components/ui/LoadError';
import { AccountSkeleton } from '@/app/components/ui/Loader';
import DetailsForm from './DetailsForm';
import PasswordForm from './PasswordForm';

interface SectionProps {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

function Section({ id, title, description, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="surface p-5 sm:p-6">
      <h2 id={id} className="text-2xl text-ink">{title}</h2>
      <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">{description}</p>
      {children}
    </section>
  );
}

// Render this inside AuthGuard only, so no request runs before the session is
// confirmed.
export default function AccountSettings() {
  const { user } = useCurrentUser();
  const { data: account, isError, refetch } = useAccountQuery(user?.id);

  if (!account) {
    return isError ? <LoadError title="Failed to load your account." onRetry={refetch} /> : <AccountSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Section id="details-title" title="Your details" description="Readers see your name on your pieces. Only you and an admin can see the rest.">
        <DetailsForm account={account} />
      </Section>
      <Section id="password-title" title="Change password" description="This signs you out everywhere else. You stay signed in here.">
        <PasswordForm username={account.username} />
      </Section>
    </div>
  );
}
