// ─── Maqra — Shared TypeScript Types ───────────────────────────────────────

export type Language = 'ar' | 'fr' | 'amazigh';
export type ReadingStatus = 'to-read' | 'in-progress' | 'finished';

export interface Book {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  language: Language;
  status: ReadingStatus;
  rating: number; // 0–5
  coverUri?: string; // local file URI from camera/gallery
  addedAt: string; // ISO date string
  finishedAt?: string; // ISO date string when status → finished
}

export interface ReadingSession {
  id: string;
  bookId: string;
  startedAt: string; // ISO date string
  durationSeconds: number;
  pagesRead: number;
}

export interface UserProfile {
  name: string;
  avatarUri?: string;
  annualGoal: number; // target books to read per year
}

export interface MonthStat {
  month: string; // e.g. "Jan", "Fév"
  count: number;
}
