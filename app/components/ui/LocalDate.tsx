'use client';

import { useHydrated } from '@/app/hooks/useHydrated';
import { formatDate } from '@/app/utils/helpers';

interface LocalDateProps {
  date: string;
  withTime?: boolean;
}

// The server does not know the reader's time zone. It writes the UTC date, and
// the browser puts the local one in its place after hydration.
export default function LocalDate({ date, withTime = false }: LocalDateProps) {
  const hydrated = useHydrated();
  const text = formatDate(date, hydrated ? undefined : 'UTC');

  return <time dateTime={date} className="whitespace-nowrap">{withTime ? text : text.split(',')[0]}</time>;
}
