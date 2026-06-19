// ─── Maqra — Screen 1: Library Dashboard ─────────────────────────────────────
// Header zellige-inspired avec anneau objectif, stats rapides, filtres, FlatList.

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useLibraryStore, selectBooks, selectProfile } from '@/store/useLibraryStore';
import { useBookFilters } from '@/hooks/useBookFilters';
import { finishedBooksCount, finishedThisMonth, progressPercent, totalReadingTime, formatDuration } from '@/lib/calculations';
import { BookCard } from '@/components/BookCard';
import { FilterBar } from '@/components/FilterBar';
import { RingProgress } from '@/components/RingProgress';
import { AddBookModal } from '@/components/AddBookModal';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import type { Book } from '@/types';

export default function LibraryScreen() {
  const router = useRouter();
  const books = useLibraryStore(selectBooks);
  const profile = useLibraryStore(selectProfile);
  const addBook = useLibraryStore((s) => s.addBook);
  const sessions = useLibraryStore((s) => s.sessions);

  const [modalVisible, setModalVisible] = useState(false);

  const {
    filtered, searchQuery, statusFilter, languageFilter,
    setSearchQuery, setStatusFilter, setLanguageFilter,
  } = useBookFilters(books);

  const finishedCount = finishedBooksCount(books);
  const finishedMonth = finishedThisMonth(books);
  const goalPct = progressPercent(finishedCount, profile.annualGoal);
  const totalTime = totalReadingTime(sessions);

  const handleBookPress = (book: Book) => {
    router.push(`/(tabs)/book/${book.id}`);
  };

  const EmptyState = () => (
    <Animated.View entering={FadeIn.delay(200)} style={styles.emptyContainer}>
      <View style={styles.emptyIconWrap}>
        <Text style={styles.emptyEmoji}>مقرأ</Text>
      </View>
      <Text style={styles.emptyTitle}>Votre bibliothèque est vide</Text>
      <Text style={styles.emptySubtitle}>
        Commencez par ajouter votre premier livre.{'\n'}Appuyez sur le bouton{' '}
        <Text style={{ color: Colors.majorelle, fontFamily: FontFamily.bold }}>+</Text>
      </Text>
    </Animated.View>
  );

  const Header = () => (
    <View style={styles.header}>
      {/* ── Top bar ─────────────────────────── */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>مرحباً بك 👋</Text>
          <Text style={styles.appName}>مقرأ — Ma Bibliothèque</Text>
        </View>
        <RingProgress
          percent={goalPct}
          size={76}
          strokeWidth={7}
          color={Colors.gold}
          trackColor={Colors.bgElevated}
          label={`${finishedCount}`}
          sublabel={`/ ${profile.annualGoal}`}
        />
      </View>

      {/* ── Stats strip ─────────────────────── */}
      <View style={styles.statsStrip}>
        <View style={styles.statItem}>
          <Text style={[styles.statVal, { color: Colors.majorelle }]}>{books.length}</Text>
          <Text style={styles.statLbl}>Livres</Text>
        </View>
        <View style={styles.statSep} />
        <View style={styles.statItem}>
          <Text style={[styles.statVal, { color: Colors.mint }]}>{finishedCount}</Text>
          <Text style={styles.statLbl}>Terminés</Text>
        </View>
        <View style={styles.statSep} />
        <View style={styles.statItem}>
          <Text style={[styles.statVal, { color: Colors.terracotta }]}>{finishedMonth}</Text>
          <Text style={styles.statLbl}>Ce mois</Text>
        </View>
        <View style={styles.statSep} />
        <View style={styles.statItem}>
          <Text style={[styles.statVal, { color: Colors.gold }]}>{formatDuration(totalTime)}</Text>
          <Text style={styles.statLbl}>Lu</Text>
        </View>
      </View>

      {/* ── Filters ──────────────────────────── */}
      <FilterBar
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        languageFilter={languageFilter}
        onSearchChange={setSearchQuery}
        onStatusChange={setStatusFilter}
        onLanguageChange={setLanguageFilter}
      />

      {/* ── Section title ─────────────────────── */}
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>
          {filtered.length} livre{filtered.length !== 1 ? 's' : ''}
          {(searchQuery || statusFilter !== 'all' || languageFilter !== 'all')
            ? ' trouvé' + (filtered.length !== 1 ? 's' : '') : ''}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={filtered}
        keyExtractor={(b) => b.id}
        renderItem={({ item, index }) => (
          <BookCard book={item} index={index} onPress={() => handleBookPress(item)} />
        )}
        ListEmptyComponent={<EmptyState />}
        ListHeaderComponent={<Header />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Ajouter un livre"
      >
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>

      <AddBookModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={addBook}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  list: { paddingBottom: 110 },

  header: { gap: 14, paddingBottom: 6 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  greeting: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  appName: {
    fontFamily: FontFamily.arabicBold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
  },

  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    marginHorizontal: 16,
    borderRadius: 18,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statVal: { fontFamily: FontFamily.bold, fontSize: FontSize.lg },
  statLbl: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted },
  statSep: { width: 1, height: 28, backgroundColor: Colors.border },

  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 70,
    paddingHorizontal: 40,
    gap: 16,
  },
  emptyIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.majorelle + '18',
    borderWidth: 1,
    borderColor: Colors.majorelle + '40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: {
    fontFamily: FontFamily.arabicBold,
    fontSize: FontSize.lg,
    color: Colors.majorelle,
  },
  emptyTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },

  fab: {
    position: 'absolute',
    bottom: 90,
    right: 22,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.majorelle,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.majorelle,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 10,
  },
  fabIcon: {
    fontSize: 28,
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
    lineHeight: 34,
  },
});
