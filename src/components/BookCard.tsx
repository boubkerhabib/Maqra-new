// ─── Maqra — BookCard redesign ───────────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import { rtlTextStyle, rtlRowStyle, languageLabel, isRTL } from '@/lib/rtl';
import { progressPercent } from '@/lib/calculations';
import type { Book } from '@/types';

interface BookCardProps {
  book: Book;
  index: number;
  onPress: () => void;
}

const STATUS_LABELS: Record<Book['status'], string> = {
  'to-read': 'À lire',
  'in-progress': 'En cours',
  'finished': 'Terminé',
};
const STATUS_COLORS: Record<Book['status'], string> = {
  'to-read': Colors.statusToRead,
  'in-progress': Colors.statusInProgress,
  'finished': Colors.statusFinished,
};
const LANG_COLORS: Record<Book['language'], string> = {
  ar: Colors.langAr,
  fr: Colors.langFr,
  amazigh: Colors.langAmazigh,
};

export function BookCard({ book, index, onPress }: BookCardProps) {
  const pct = Math.round(progressPercent(book.currentPage, book.totalPages));
  const rtl = isRTL(book.language);

  return (
    <Animated.View entering={FadeInDown.delay(index * 55).springify().damping(16)}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={`${book.title} — ${STATUS_LABELS[book.status]}`}
      >
        {/* Left accent bar (status color) */}
        <View style={[styles.accentBar, { backgroundColor: STATUS_COLORS[book.status] }]} />

        {/* Cover */}
        <View style={styles.coverWrap}>
          {book.coverUri ? (
            <Image source={{ uri: book.coverUri }} style={styles.cover} />
          ) : (
            <View style={[styles.cover, styles.coverPh]}>
              <Text style={styles.coverInitial}>
                {book.title.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={[styles.info, rtl && { alignItems: 'flex-end' }]}>
          <Text style={[styles.title, rtlTextStyle(book.language)]} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={[styles.author, rtlTextStyle(book.language)]} numberOfLines={1}>
            {book.author || 'Auteur inconnu'}
          </Text>

          <View style={[styles.badges, rtl && { flexDirection: 'row-reverse' }]}>
            <View style={[styles.badge, { backgroundColor: LANG_COLORS[book.language] + '20', borderColor: LANG_COLORS[book.language] + '50' }]}>
              <Text style={[styles.badgeTxt, { color: LANG_COLORS[book.language] }]}>
                {languageLabel(book.language)}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: STATUS_COLORS[book.status] + '20', borderColor: STATUS_COLORS[book.status] + '50' }]}>
              <Text style={[styles.badgeTxt, { color: STATUS_COLORS[book.status] }]}>
                {STATUS_LABELS[book.status]}
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          {book.status !== 'to-read' && (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, {
                  width: `${pct}%` as any,
                  backgroundColor: STATUS_COLORS[book.status],
                }]} />
              </View>
              <Text style={styles.progressTxt}>{pct}%</Text>
            </View>
          )}
        </View>

        {/* Right: pages count */}
        {book.status !== 'to-read' && (
          <View style={styles.rightCol}>
            <Text style={[styles.pageCount, { color: STATUS_COLORS[book.status] }]}>
              {book.currentPage}
            </Text>
            <Text style={styles.pageTotal}>/{book.totalPages}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderRadius: 18,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    alignItems: 'center',
  },
  accentBar: {
    width: 3,
    alignSelf: 'stretch',
  },
  coverWrap: {
    margin: 12,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  cover: {
    width: 58,
    height: 82,
    resizeMode: 'cover',
  },
  coverPh: {
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitial: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.majorelle,
  },
  info: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 8,
    gap: 5,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  author: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderWidth: 1,
  },
  badgeTxt: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressTxt: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    width: 28,
    textAlign: 'right',
  },
  rightCol: {
    alignItems: 'center',
    paddingRight: 14,
  },
  pageCount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
  },
  pageTotal: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
