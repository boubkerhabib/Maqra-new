// ─── Maqra — Zustand Library Store ─────────────────────────────────────────
// All application state lives here.  Persisted to AsyncStorage via the
// Zustand persist middleware so data survives app restarts.
//
// Vibe-coding rule: this file is 100 % manually written.
// Logic must be explainable line-by-line at oral defence.

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/lib/storage';
import { SEED_BOOKS, buildSeedSessions } from '@/lib/seedData';
import type { Book, ReadingSession, UserProfile } from '@/types';

// ─── State & actions interface ───────────────────────────────────────────────

interface LibraryState {
  // ── Data ──────────────────────────────────────────────────────────────────
  books: Book[];
  sessions: ReadingSession[];
  profile: UserProfile;
  _seeded: boolean;   // true after seed data has been injected once

  // ── Book actions ───────────────────────────────────────────────────────────
  addBook: (book: Omit<Book, 'id' | 'addedAt'>) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  deleteBook: (id: string) => void;

  // ── Session actions ────────────────────────────────────────────────────────
  addSession: (session: Omit<ReadingSession, 'id'>) => void;
  deleteSession: (id: string) => void;

  // ── Profile actions ────────────────────────────────────────────────────────
  setProfile: (updates: Partial<UserProfile>) => void;

  // ── Seed action (called once on first launch) ──────────────────────────────
  seedLibrary: () => void;
}

// ─── Default values ──────────────────────────────────────────────────────────

const DEFAULT_PROFILE: UserProfile = {
  name: 'Lecteur',
  annualGoal: 12,
};

// ─── Utility: generate a unique ID ───────────────────────────────────────────
// Uses Date.now() + a random suffix — sufficient for local-only data.
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Store definition ────────────────────────────────────────────────────────

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      // ── Initial state ──────────────────────────────────────────────────────
      books: [],
      sessions: [],
      profile: DEFAULT_PROFILE,
      _seeded: false,

      // ── addBook ────────────────────────────────────────────────────────────
      // Receives all book fields except id and addedAt (generated here).
      addBook: (book) =>
        set((state) => ({
          books: [
            ...state.books,
            {
              ...book,
              id: generateId(),
              addedAt: new Date().toISOString(),
            },
          ],
        })),

      // ── updateBook ─────────────────────────────────────────────────────────
      // Merges partial updates into the matching book.
      // If status changes to 'finished' and finishedAt is not already set,
      // we stamp the current time.
      updateBook: (id, updates) =>
        set((state) => ({
          books: state.books.map((b) => {
            if (b.id !== id) return b;
            const merged = { ...b, ...updates };
            // Auto-stamp finishedAt when status flips to finished
            if (updates.status === 'finished' && !merged.finishedAt) {
              merged.finishedAt = new Date().toISOString();
            }
            return merged;
          }),
        })),

      // ── deleteBook ─────────────────────────────────────────────────────────
      // Removes the book AND all associated reading sessions.
      deleteBook: (id) =>
        set((state) => ({
          books: state.books.filter((b) => b.id !== id),
          sessions: state.sessions.filter((s) => s.bookId !== id),
        })),

      // ── addSession ─────────────────────────────────────────────────────────
      // Saves a completed reading session and updates the book's currentPage.
      addSession: (session) =>
        set((state) => {
          const newSession: ReadingSession = {
            ...session,
            id: generateId(),
          };
          // Update the book's currentPage with the session's end page
          const updatedBooks = state.books.map((b) => {
            if (b.id !== session.bookId) return b;
            // currentPage is already updated before calling addSession,
            // but we double-check status here: if currentPage >= totalPages,
            // auto-flip to finished.
            const shouldFinish =
              b.currentPage >= b.totalPages && b.status !== 'finished';
            return shouldFinish
              ? { ...b, status: 'finished' as const, finishedAt: new Date().toISOString() }
              : b;
          });
          return {
            sessions: [newSession, ...state.sessions],
            books: updatedBooks,
          };
        }),

      // ── deleteSession ──────────────────────────────────────────────────────
      deleteSession: (id) =>
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== id),
        })),

      // ── setProfile ─────────────────────────────────────────────────────────
      setProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),

      // ── seedLibrary ────────────────────────────────────────────────────────
      // Inserts 10 demo books + sample sessions on first launch.
      // _seeded flag prevents re-insertion after app restart.
      seedLibrary: () =>
        set((state) => {
          if (state._seeded) return {}; // already seeded — do nothing

          // Build Book objects with generated IDs
          const now = new Date();
          const seededBooks: Book[] = SEED_BOOKS.map((b, i) => ({
            ...b,
            id: `seed-${i}-${Math.random().toString(36).slice(2, 6)}`,
            // Spread addedAt across the last 60 days for realistic history
            addedAt: new Date(now.getTime() - (60 - i * 6) * 86400000).toISOString(),
          }));

          // Build sessions using the generated book IDs
          const bookIds = seededBooks.map((b) => b.id);
          const seededSessions: ReadingSession[] = buildSeedSessions(bookIds).map(
            (s, i) => ({ ...s, id: `seed-sess-${i}` })
          );

          return {
            books: seededBooks,
            sessions: seededSessions,
            _seeded: true,
          };
        }),
    }),

    // ── Persist config ───────────────────────────────────────────────────────
    {
      name: 'maqra:library-store',
      storage: createJSONStorage(() => zustandAsyncStorage),
    }
  )
);

// ─── Selector helpers (memoisation-friendly) ─────────────────────────────────
// Usage: const books = useLibraryStore(selectBooks);

export const selectBooks = (s: LibraryState) => s.books;
export const selectSessions = (s: LibraryState) => s.sessions;
export const selectProfile = (s: LibraryState) => s.profile;
export const selectBookById = (id: string) => (s: LibraryState) =>
  s.books.find((b) => b.id === id);
export const selectSessionsByBook = (bookId: string) => (s: LibraryState) =>
  s.sessions.filter((s) => s.bookId === bookId);
