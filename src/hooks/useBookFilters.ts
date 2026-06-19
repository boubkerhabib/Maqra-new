// ─── Maqra — useBookFilters hook ────────────────────────────────────────────
// Encapsulates all search + filter logic for the Library screen.
// Returns filtered books and the current filter state + setters.

import { useState, useMemo } from 'react';
import type { Book, Language, ReadingStatus } from '@/types';

export type StatusFilter = ReadingStatus | 'all';
export type LanguageFilter = Language | 'all';

interface UseBookFiltersResult {
  filtered: Book[];
  searchQuery: string;
  statusFilter: StatusFilter;
  languageFilter: LanguageFilter;
  setSearchQuery: (q: string) => void;
  setStatusFilter: (f: StatusFilter) => void;
  setLanguageFilter: (f: LanguageFilter) => void;
  clearFilters: () => void;
}

export function useBookFilters(books: Book[]): UseBookFiltersResult {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>('all');

  // useMemo ensures we only re-filter when books or filter values change,
  // not on every render — important for large libraries.
  const filtered = useMemo(() => {
    let result = books;

    // 1. Status filter
    if (statusFilter !== 'all') {
      result = result.filter((b) => b.status === statusFilter);
    }

    // 2. Language filter
    if (languageFilter !== 'all') {
      result = result.filter((b) => b.language === languageFilter);
    }

    // 3. Search query — case-insensitive match on title or author
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      );
    }

    return result;
  }, [books, statusFilter, languageFilter, searchQuery]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setLanguageFilter('all');
  };

  return {
    filtered,
    searchQuery,
    statusFilter,
    languageFilter,
    setSearchQuery,
    setStatusFilter,
    setLanguageFilter,
    clearFilters,
  };
}
