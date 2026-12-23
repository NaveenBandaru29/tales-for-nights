interface Publishable {
  status?: 'published' | 'draft';
  publishAt?: string | null;
}

/** Why readers cannot see a piece yet. The same rule as the public lists: a date decides, then the status. */
export function hiddenLabel({ status, publishAt }: Publishable): 'Draft' | 'Scheduled' | null {
  if (publishAt) return new Date(publishAt) > new Date() ? 'Scheduled' : null;
  return status === 'draft' ? 'Draft' : null;
}
