// ─── Maqra — Screen 2: Book Detail & Reading Session (improved) ───────────────
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, Alert, SafeAreaView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useLibraryStore, selectBookById, selectSessionsByBook } from '@/store/useLibraryStore';
import { useReadingTimer } from '@/hooks/useReadingTimer';
import { progressPercent, formatDuration } from '@/lib/calculations';
import { rtlTextStyle, languageLabel, isRTL } from '@/lib/rtl';
import { RingProgress } from '@/components/RingProgress';
import { StarRating } from '@/components/StarRating';
import { TimerDisplay } from '@/components/TimerDisplay';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';

const STATUS_LABELS: Record<string, string> = {
  'to-read': 'À lire', 'in-progress': 'En cours', 'finished': 'Terminé',
};
const STATUS_COLORS: Record<string, string> = {
  'to-read': Colors.statusToRead, 'in-progress': Colors.statusInProgress, 'finished': Colors.statusFinished,
};
const LANG_COLORS: Record<string, string> = {
  ar: Colors.langAr, fr: Colors.langFr, amazigh: Colors.langAmazigh,
};

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const book = useLibraryStore(selectBookById(id ?? ''));
  const sessions = useLibraryStore(selectSessionsByBook(id ?? ''));
  const updateBook = useLibraryStore((s) => s.updateBook);
  const addSession = useLibraryStore((s) => s.addSession);
  const deleteBook = useLibraryStore((s) => s.deleteBook);
  const { elapsed, timerState, start, pause, stop } = useReadingTimer();
  const [pageInput, setPageInput] = useState('');
  const [pageAtStart, setPageAtStart] = useState(0);

  if (!book) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={{ fontSize: 56 }}>📚</Text>
          <Text style={styles.notFoundText}>Livre introuvable</Text>
          <TouchableOpacity style={styles.backPill} onPress={() => router.back()}>
            <Text style={styles.backPillTxt}>← Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const pct = progressPercent(book.currentPage, book.totalPages);
  const rtl = isRTL(book.language);
  const totalTime = sessions.reduce((a, s) => a + s.durationSeconds, 0);

  const handleUpdatePage = () => {
    const p = parseInt(pageInput, 10);
    if (isNaN(p) || p < 0 || p > book.totalPages) {
      Alert.alert('Page invalide', `Valeur entre 0 et ${book.totalPages}.`);
      return;
    }
    updateBook(book.id, {
      currentPage: p,
      status: p >= book.totalPages ? 'finished' : p > 0 ? 'in-progress' : book.status,
    });
    setPageInput('');
  };

  const handleStart = useCallback(() => {
    setPageAtStart(book.currentPage);
    start();
  }, [book.currentPage, start]);

  const handleStop = useCallback(() => {
    const secs = stop();
    if (secs < 5) return;
    addSession({
      bookId: book.id,
      startedAt: new Date().toISOString(),
      durationSeconds: secs,
      pagesRead: Math.max(0, book.currentPage - pageAtStart),
    });
  }, [stop, book.id, book.currentPage, pageAtStart, addSession]);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Hero */}
          <View style={styles.hero}>
            {book.coverUri
              ? <Image source={{ uri: book.coverUri }} style={StyleSheet.absoluteFill as any} blurRadius={18} />
              : <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.bgElevated }]} />}
            <View style={styles.heroOverlay} />
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <View style={styles.heroContent}>
              <View style={styles.coverCard}>
                {book.coverUri
                  ? <Image source={{ uri: book.coverUri }} style={styles.coverImg} />
                  : <View style={[styles.coverImg, styles.coverPh]}><Text style={{ fontSize: 40 }}>📖</Text></View>}
              </View>
              <View style={styles.heroMeta}>
                <Text style={[styles.heroTitle, rtlTextStyle(book.language)]} numberOfLines={3}>{book.title}</Text>
                <Text style={[styles.heroAuthor, rtlTextStyle(book.language)]} numberOfLines={1}>{book.author}</Text>
                <View style={[styles.badgeRow, rtl && { flexDirection: 'row-reverse' }]}>
                  <View style={[styles.badge, { backgroundColor: LANG_COLORS[book.language] + '30' }]}>
                    <Text style={[styles.badgeTxt, { color: LANG_COLORS[book.language] }]}>{languageLabel(book.language)}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: STATUS_COLORS[book.status] + '25' }]}>
                    <Text style={[styles.badgeTxt, { color: STATUS_COLORS[book.status] }]}>{STATUS_LABELS[book.status]}</Text>
                  </View>
                </View>
                <StarRating rating={book.rating} onRate={(r) => updateBook(book.id, { rating: r })} size={22} />
              </View>
            </View>
          </View>

          {/* Body */}
          <View style={styles.body}>
            {/* Progress */}
            <Animated.View entering={FadeInDown.delay(80)} style={styles.card}>
              <View style={styles.progressRow}>
                <RingProgress percent={pct} size={120} strokeWidth={10} color={Colors.majorelle}
                  label={`${Math.round(pct)}%`} sublabel="progression" />
                <View style={styles.metaCol}>
                  {[
                    { lbl: 'Pages lues', val: `${book.currentPage} / ${book.totalPages}` },
                    { lbl: 'Temps total', val: formatDuration(totalTime) },
                    { lbl: 'Sessions', val: String(sessions.length) },
                  ].map((m) => (
                    <View key={m.lbl} style={styles.metaItem}>
                      <Text style={styles.metaLbl}>{m.lbl}</Text>
                      <Text style={styles.metaVal}>{m.val}</Text>
                    </View>
                  ))}
                </View>
              </View>
              {book.status !== 'finished' && (
                <View style={styles.pageRow}>
                  <TextInput
                    style={styles.pageInput} value={pageInput} onChangeText={setPageInput}
                    placeholder={`Nouvelle page (/${book.totalPages})`}
                    placeholderTextColor={Colors.textMuted} keyboardType="number-pad"
                    returnKeyType="done" onSubmitEditing={handleUpdatePage}
                    accessibilityLabel="Page actuelle"
                  />
                  <TouchableOpacity style={styles.pageBtn} onPress={handleUpdatePage}>
                    <Text style={styles.pageBtnTxt}>Maj</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>

            {/* Timer */}
            <Animated.View entering={FadeInDown.delay(160)}>
              <Text style={styles.secTitle}>⏱  Session de lecture</Text>
              <TimerDisplay elapsed={elapsed} timerState={timerState}
                onStart={handleStart} onPause={pause} onStop={handleStop} />
            </Animated.View>

            {/* Actions */}
            {book.status !== 'finished' && (
              <Animated.View entering={FadeInDown.delay(240)}>
                <TouchableOpacity style={styles.finishBtn}
                  onPress={() => updateBook(book.id, { status: 'finished', currentPage: book.totalPages })}>
                  <Text style={styles.finishTxt}>✅  Marquer comme terminé</Text>
                </TouchableOpacity>
              </Animated.View>
            )}
            {book.status === 'finished' && (
              <View style={styles.doneBanner}><Text style={styles.doneTxt}>🎉  Félicitations, livre terminé !</Text></View>
            )}
            <TouchableOpacity style={styles.deleteBtn} onPress={() => Alert.alert(
              'Supprimer ce livre ?', 'Les sessions associées seront supprimées.',
              [{ text: 'Annuler', style: 'cancel' },
               { text: 'Supprimer', style: 'destructive', onPress: () => { deleteBook(book.id); router.back(); } }])}>
              <Text style={styles.deleteTxt}>🗑  Supprimer ce livre</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingBottom: 50 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  notFoundText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.lg, color: Colors.textSecondary },
  backPill: { backgroundColor: Colors.majorelle + '20', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, borderWidth: 1, borderColor: Colors.majorelle },
  backPillTxt: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.majorelle },
  hero: { height: 290, position: 'relative' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: Colors.bg, opacity: 0.74 },
  backBtn: { position: 'absolute', top: 16, left: 16, zIndex: 10, width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.bgCard + 'CC', borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 18, color: Colors.textPrimary },
  heroContent: { position: 'absolute', bottom: 18, left: 18, right: 18, flexDirection: 'row', gap: 14, alignItems: 'flex-end' },
  coverCard: { borderRadius: 12, overflow: 'hidden', elevation: 10 },
  coverImg: { width: 90, height: 130, resizeMode: 'cover' },
  coverPh: { backgroundColor: Colors.bgElevated, alignItems: 'center', justifyContent: 'center' },
  heroMeta: { flex: 1, gap: 6 },
  heroTitle: { fontFamily: FontFamily.bold, fontSize: FontSize.lg, color: Colors.textPrimary, lineHeight: 24 },
  heroAuthor: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary },
  badgeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontFamily: FontFamily.medium, fontSize: FontSize.xs },
  body: { paddingHorizontal: 16, paddingTop: 18, gap: 16 },
  card: { backgroundColor: Colors.bgCard, borderRadius: 20, padding: 18, gap: 16, borderWidth: 1, borderColor: Colors.border },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  metaCol: { flex: 1, gap: 10 },
  metaItem: { gap: 2 },
  metaLbl: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted },
  metaVal: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary },
  pageRow: { flexDirection: 'row', gap: 10 },
  pageInput: { flex: 1, backgroundColor: Colors.bgElevated, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontFamily: FontFamily.regular, fontSize: FontSize.base, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  pageBtn: { backgroundColor: Colors.majorelle, borderRadius: 12, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  pageBtnTxt: { fontFamily: FontFamily.bold, fontSize: FontSize.sm, color: '#FFF' },
  secTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textSecondary, marginBottom: 10 },
  finishBtn: { backgroundColor: Colors.mint + '20', borderRadius: 16, paddingVertical: 15, alignItems: 'center', borderWidth: 1, borderColor: Colors.mint },
  finishTxt: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.mint },
  doneBanner: { backgroundColor: Colors.mint + '20', borderRadius: 16, paddingVertical: 15, alignItems: 'center', borderWidth: 1, borderColor: Colors.mint },
  doneTxt: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.mint },
  deleteBtn: { paddingVertical: 14, alignItems: 'center' },
  deleteTxt: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.terracotta },
});
