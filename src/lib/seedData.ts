// ─── Maqra — Seed Data ──────────────────────────────────────────────────────
// 10 livres de test couvrant les 3 langues (ar / fr / amazigh) et tous les statuts.
// Injecté dans le store uniquement si la bibliothèque est vide (premier lancement).

import type { Book, ReadingSession } from '@/types';

// ── Helper ────────────────────────────────────────────────────────────────────
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

// ── Livres ────────────────────────────────────────────────────────────────────
export const SEED_BOOKS: Omit<Book, 'id' | 'addedAt'>[] = [
  // ── Arabe ──────────────────────────────────────────────────────────────────
  {
    title: 'الأمير الصغير',
    author: 'أنطوان دو سانت-إكزوبيري',
    totalPages: 112,
    currentPage: 112,
    language: 'ar',
    status: 'finished',
    rating: 5,
    finishedAt: daysAgo(3),
  },
  {
    title: 'في قلب المدينة',
    author: 'إدريس الشرايبي',
    totalPages: 240,
    currentPage: 130,
    language: 'ar',
    status: 'in-progress',
    rating: 4,
  },
  {
    title: 'الخيميائي',
    author: 'باولو كويلو',
    totalPages: 197,
    currentPage: 0,
    language: 'ar',
    status: 'to-read',
    rating: 0,
  },
  // ── Français ───────────────────────────────────────────────────────────────
  {
    title: "L'Étranger",
    author: 'Albert Camus',
    totalPages: 186,
    currentPage: 186,
    language: 'fr',
    status: 'finished',
    rating: 5,
    finishedAt: daysAgo(12),
  },
  {
    title: 'Le Lion et la Gazelle',
    author: 'Abdellatif Laâbi',
    totalPages: 220,
    currentPage: 80,
    language: 'fr',
    status: 'in-progress',
    rating: 4,
  },
  {
    title: 'La Boîte à merveilles',
    author: 'Ahmed Sefrioui',
    totalPages: 188,
    currentPage: 188,
    language: 'fr',
    status: 'finished',
    rating: 4,
    finishedAt: daysAgo(30),
  },
  {
    title: 'Le Maroc en marche',
    author: 'Mohammed Cherkaoui',
    totalPages: 310,
    currentPage: 0,
    language: 'fr',
    status: 'to-read',
    rating: 0,
  },
  {
    title: 'Notre-Dame de Paris',
    author: 'Victor Hugo',
    totalPages: 698,
    currentPage: 200,
    language: 'fr',
    status: 'in-progress',
    rating: 3,
  },
  // ── Amazigh ────────────────────────────────────────────────────────────────
  {
    title: 'ⵜⴰⵎⴰⵣⵉⵖⵜ ⵏ ⵓⵎⵣⵔⵓⵢ',
    author: 'Mohammed Akounad',
    totalPages: 165,
    currentPage: 165,
    language: 'amazigh',
    status: 'finished',
    rating: 5,
    finishedAt: daysAgo(7),
  },
  {
    title: 'ⴰⵙⴰⴽⵓⴷ ⵏ ⵜⵎⴰⵣⵉⵖⵜ',
    author: 'Hassan Banhakeia',
    totalPages: 280,
    currentPage: 60,
    language: 'amazigh',
    status: 'in-progress',
    rating: 4,
  },
];

// ── Sessions de lecture de test ───────────────────────────────────────────────
// Générées après insertion des livres dans le store.
// La fonction reçoit les IDs attribués par le store.
export function buildSeedSessions(bookIds: string[]): Omit<ReadingSession, 'id'>[] {
  // bookIds[0] = الأمير الصغير (terminé)
  // bookIds[1] = في قلب المدينة (en cours)
  // bookIds[3] = L'Étranger (terminé)
  // bookIds[4] = Le Lion et la Gazelle (en cours)
  return [
    { bookId: bookIds[0], startedAt: daysAgo(5), durationSeconds: 2700, pagesRead: 56 },
    { bookId: bookIds[0], startedAt: daysAgo(3), durationSeconds: 3600, pagesRead: 56 },
    { bookId: bookIds[1], startedAt: daysAgo(2), durationSeconds: 1800, pagesRead: 30 },
    { bookId: bookIds[1], startedAt: daysAgo(1), durationSeconds: 2400, pagesRead: 40 },
    { bookId: bookIds[3], startedAt: daysAgo(14), durationSeconds: 3000, pagesRead: 90 },
    { bookId: bookIds[3], startedAt: daysAgo(12), durationSeconds: 3600, pagesRead: 96 },
    { bookId: bookIds[4], startedAt: daysAgo(1), durationSeconds: 1500, pagesRead: 40 },
    { bookId: bookIds[8], startedAt: daysAgo(8), durationSeconds: 4200, pagesRead: 165 },
    { bookId: bookIds[9], startedAt: daysAgo(0), durationSeconds: 1200, pagesRead: 30 },
  ];
}
