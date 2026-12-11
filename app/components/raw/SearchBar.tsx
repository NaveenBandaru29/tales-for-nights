'use client';

import SearchIcon from '@/public/Icons/SearchIcon';
import { useState, useEffect } from 'react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string
}

export default function SearchBar({ onSearch, placeholder }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Use useEffect to update the debounced query after a delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500); // Delay in ms (500ms)

    // Clear the timeout if the query changes before the timer is complete
    return () => clearTimeout(timer);
  }, [query]);

  // Trigger the search when the debounced query changes
  useEffect(() => {
    if (debouncedQuery) {
      onSearch(debouncedQuery);
    }
    else {
      onSearch("")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  return (
    <div className="group relative w-full flex-grow">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder || "Search..."}
        className="field py-3 pl-11 pr-4"
      />
      <div className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 items-center justify-center text-muted transition-colors group-focus-within:text-brass">
        <SearchIcon className="text-lg" />
      </div>
    </div>
  );
}
