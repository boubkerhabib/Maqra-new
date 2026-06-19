// ─── Maqra — SessionHistoryItem component ───────────────────────────────────
// A single reading session row in the history FlatList.
// SlideInRight animation on render. Long-press to delete.

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { SlideInRight } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import { formatDuration } from '@/lib/calculations';
import type { ReadingSession, Book } from '@/types';

interface SessionHistoryItemProps {
  session: ReadingSession;
  book?: Book;
  index: number;
  onDelete: () => void;
}

export function SessionHistoryItem({ session, book, index, onDelete }: SessionHistoryItemProps) {
  const date = new Date(session.startedAt);
  const dateStr = date.toLocaleDateString('fr-MA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('fr-MA', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Animated.View entering={SlideInRight.delay(index * 50).springify().damping(14)}>
      <TouchableOpacity
        style={styles.row}
        onLongPress={onDelete}
        accessibilityRole="button"
        accessibilityHint="Appui long pour supprimer"
      >
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>📖</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.bookTitle} numberOfLines={1}>
            {book?.title ?? 'Livre supprimé'}
          </Text>
          <Text style={styles.meta}>
            {dateStr} à {timeStr}
          </Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.duration}>{formatDuration(session.durationSeconds)}</Text>
          {session.pagesRead > 0 && (
            <Text style={styles.pages}>+{session.pagesRead} p.</Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  bookTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  meta: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  stats: {
    alignItems: 'flex-end',
    gap: 2,
  },
  duration: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: Colors.mint,
  },
  pages: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
