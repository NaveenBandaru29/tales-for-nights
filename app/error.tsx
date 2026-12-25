'use client';

import { useEffect } from 'react';
import Button from '@/app/components/ui/Button';
import LinkButton from '@/app/components/ui/LinkButton';

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[75svh] w-full max-w-md flex-col justify-center px-4 text-center">
      <p className="eyebrow">Something broke</p>
      <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">This page did not load</h1>
      <p className="mt-4 text-sm text-muted">It is not your fault. Try again, or come back in a while.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" variant="primary" onClick={() => retry()}>
          Try again
        </Button>
        <LinkButton href="/">Return Home</LinkButton>
      </div>
    </div>
  );
}
