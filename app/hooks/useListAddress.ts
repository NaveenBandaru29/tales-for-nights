'use client';

import { useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { listQuery, listSearch } from '@/app/utils/listQuery';

/**
 * The search and the page of a public list. Both are in the address, so Back keeps
 * them and every page of the list has a link that a search engine can follow.
 */
export function useListAddress() {
  const address = useSearchParams();
  const pathname = usePathname();
  const [params, setParams] = useState(() => listQuery((name) => address.get(name)));

  // A link to this same page, such as "Tales" in the menu, changes only the address.
  const text = address.toString();
  const [seen, setSeen] = useState(text);
  if (text !== seen) {
    setSeen(text);
    setParams(listQuery((name) => address.get(name)));
  }

  const show = (query: string, page: number) => {
    setParams((prev) => ({ ...prev, query, page }));
    window.history.replaceState(null, '', listSearch(query, page) || pathname);
  };

  /** Goes to a page without a new address: the old one points past the end. */
  const stepBackTo = (page: number) => setParams((prev) => ({ ...prev, page }));

  const pageHref = (page: number) => `${pathname}${listSearch(params.query, page)}`;

  return { params, show, stepBackTo, pageHref };
}
