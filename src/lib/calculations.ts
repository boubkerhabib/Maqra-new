// ─── Maqra — Business Logic Calculations ────────────────────────────────────
// Pure functions — no side effects, no imports from store.
// Each function must be understandable and explainable line-by-line.

import type { Book, ReadingSession, MonthStat } from '@/types';

/**
 * Compute reading progress as a percentage (0–100).
 * Guards against division by zero.
 */
export function progressPercent(currentPage: number, totalPages: number): number {
  if (totalPages <= 0) return 0;
  const raw = (currentPage / totalPages) * 100;
  // Clamp to [0, 100]
  return Math.min(100, Math.max(0, raw));
}

/**
 * Sum all session durations in seconds.
 */
export function totalReadingTime(sessions: ReadingSession[]): number {
  return sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
}

/**
 * Sum all pages read across sessions.
 */
export function totalPagesRead(sessions: ReadingSession[]): number {
  return sessions.reduce((acc, s) => acc + s.pagesRead, 0);
}

/**
 * Count books with status === 'finished'.
 */
export function finishedBooksCount(books: Book[]): number {
  return books.filter((b) => b.status === 'finished').length;
}

/**
 * Count books finished in the current calendar month.
 */
export function finishedThisMonth(books: Book[]): number {
  const now = new Date();
  return books.filter((b) => {
    if (b.status !== 'finished' || !b.finishedAt) return false;
    const d = new Date(b.finishedAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
}

/**
 * Compute the reading streak: the number of consecutive days (ending today or
 * yesterday) on which at least one reading session occurred.
 *
 * Algorithm:
 * 1. Extract unique session dates as YYYY-MM-DD strings.
 * 2. Sort descending.
 * 3. Walk backwards from today counting consecutive days.
 */
export function computeStreak(sessions: ReadingSession[]): number {
  if (sessions.length === 0) return 0;

  // Build a Set of date strings "YYYY-MM-DD" that have sessions
  const dateset = new Set<string>();
  for (const s of sessions) {
    const d = new Date(s.startedAt);
    const key = d.toISOString().slice(0, 10); // "YYYY-MM-DD"
    dateset.add(key);
  }

  // Start counting from today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let cursor = new Date(today);

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (dateset.has(key)) {
      streak++;
      // Move cursor back by one day
      cursor.setDate(cursor.getDate() - 1);
    } else {
      // Allow a gap of one day (yesterday) at the start before breaking
      if (streak === 0) {
        // Check yesterday in case the user hasn't read today yet
        cursor.setDate(cursor.getDate() - 1);
        const yKey = cursor.toISOString().slice(0, 10);
        if (dateset.has(yKey)) {
          streak++;
          cursor.setDate(cursor.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  return streak;
}

/**
 * Aggregate finished books per month for the last 6 calendar months.
 * Returns an array ordered from oldest to most recent, suitable for a bar chart.
 */
export function booksByMonth(books: Book[]): MonthStat[] {
  const SHORT_MONTHS_FR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun',
    'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

  const now = new Date();
  const result: MonthStat[] = [];

  for (let i = 5; i >= 0; i--) {
    // Go back i months from current month
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth(); // 0-indexed

    const count = books.filter((b) => {
      if (b.status !== 'finished' || !b.finishedAt) return false;
      const fd = new Date(b.finishedAt);
      return fd.getFullYear() === year && fd.getMonth() === month;
    }).length;

    result.push({ month: SHORT_MONTHS_FR[month], count });
  }

  return result;
}

/**
 * Format seconds into a human-readable "Xh Ym" or "Ym Zs" string.
 */
export function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/**
 * Format seconds as MM:SS for the stopwatch display.
 */
export function formatStopwatch(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
