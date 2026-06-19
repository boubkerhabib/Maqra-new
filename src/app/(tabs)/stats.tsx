// ─── Maqra — Screen 3: Statistics & Profile (improved) ───────────────────────
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, SafeAreaView, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useLibraryStore, selectBooks, selectSessions, selectProfile } from '@/store/useLibraryStore';
import {
  finishedBooksCount, totalReadingTime, totalPagesRead,
  computeStreak, booksByMonth, formatDuration,
} from '@/lib/calculations';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { StatBadge } from '@/components/StatBadge';
import { MonthlyBarChart } from '@/components/MonthlyBarChart';
import { SessionHistoryItem } from '@/components/SessionHistoryItem';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';

export default function StatsScreen() {
  const books = useLibraryStore(selectBooks);
  const sessions = useLibraryStore(selectSessions);
  const profile = useLibraryStore(selectProfile);
  const setProfile = useLibraryStore((s) => s.setProfile);
  const deleteSession = useLibraryStore((s) => s.deleteSession);

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(profile.annualGoal));

  const finished = finishedBooksCount(books);
  const totalTime = totalReadingTime(sessions);
  const totalPages = totalPagesRead(sessions);
  const streak = computeStreak(sessions);
  const monthData = booksByMonth(books);

  const handleAvatarPress = async () => {
    Alert.alert('Photo de profil', 'Choisissez une source', [
      {
        text: '📷 Caméra', onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') { Alert.alert('Permission refusée', 'Accès caméra requis.'); return; }
          const res = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 });
          if (!res.canceled && res.assets.length > 0) setProfile({ avatarUri: res.assets[0].uri });
        },
      },
      {
        text: '🖼 Galerie', onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') { Alert.alert('Permission refusée', 'Accès galerie requis.'); return; }
          const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
          if (!res.canceled && res.assets.length > 0) setProfile({ avatarUri: res.assets[0].uri });
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  const Header = () => (
    <View style={styles.headerWrap}>
      <Text style={styles.pageTitle}>Statistiques</Text>

      {/* Profile card */}
      <Animated.View entering={FadeInDown.delay(60)} style={styles.profileCard}>
        <ProfileAvatar avatarUri={profile.avatarUri} name={profile.name} onPress={handleAvatarPress} />

        {editingName ? (
          <View style={styles.editRow}>
            <TextInput style={styles.nameInput} value={nameInput} onChangeText={setNameInput}
              autoFocus returnKeyType="done" onSubmitEditing={() => { if (nameInput.trim()) setProfile({ name: nameInput.trim() }); setEditingName(false); }} />
            <TouchableOpacity style={styles.saveBtn} onPress={() => { if (nameInput.trim()) setProfile({ name: nameInput.trim() }); setEditingName(false); }}>
              <Text style={styles.saveTxt}>OK</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => { setNameInput(profile.name); setEditingName(true); }}>
            <Text style={styles.profileName}>{profile.name} ✏️</Text>
          </TouchableOpacity>
        )}

        <View style={styles.goalRow}>
          <Text style={styles.goalLbl}>Objectif annuel :</Text>
          {editingGoal ? (
            <View style={styles.editRow}>
              <TextInput style={[styles.nameInput, { width: 64 }]} value={goalInput} onChangeText={setGoalInput}
                keyboardType="number-pad" autoFocus returnKeyType="done"
                onSubmitEditing={() => { const g = parseInt(goalInput, 10); if (!isNaN(g) && g > 0) setProfile({ annualGoal: g }); setEditingGoal(false); }} />
              <TouchableOpacity style={styles.saveBtn} onPress={() => { const g = parseInt(goalInput, 10); if (!isNaN(g) && g > 0) setProfile({ annualGoal: g }); setEditingGoal(false); }}>
                <Text style={styles.saveTxt}>OK</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => { setGoalInput(String(profile.annualGoal)); setEditingGoal(true); }}>
              <Text style={styles.goalVal}>{profile.annualGoal} livres ✏️</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Streak highlight */}
      <Animated.View entering={FadeInDown.delay(120)} style={styles.streakCard}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <View>
          <Text style={styles.streakVal}>{streak} jour{streak !== 1 ? 's' : ''}</Text>
          <Text style={styles.streakLbl}>Série de lecture consécutive</Text>
        </View>
      </Animated.View>

      {/* Stats grid 2×2 */}
      <Animated.View entering={FadeInDown.delay(180)} style={styles.statsGrid}>
        <StatBadge icon="📚" value={books.length} label="Livres" color={Colors.majorelle} />
        <StatBadge icon="✅" value={finished} label="Terminés" color={Colors.mint} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(220)} style={styles.statsGrid}>
        <StatBadge icon="📄" value={totalPages} label="Pages lues" color={Colors.terracotta} />
        <StatBadge icon="⏱" value={formatDuration(totalTime)} label="Temps total" color={Colors.gold} />
      </Animated.View>

      {/* Chart */}
      <Animated.View entering={FadeInDown.delay(280)} style={styles.chartWrap}>
        <MonthlyBarChart data={monthData} maxHeight={110} />
      </Animated.View>

      {/* Sessions header */}
      <View style={styles.sectionRow}>
        <Text style={styles.secTitle}>Historique des sessions</Text>
        <Text style={styles.secCount}>{sessions.length}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => {
          const book = books.find((b) => b.id === item.bookId);
          return (
            <SessionHistoryItem
              session={item} book={book} index={index}
              onDelete={() => Alert.alert('Supprimer cette session ?', undefined, [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Supprimer', style: 'destructive', onPress: () => deleteSession(item.id) },
              ])}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.noSessions}>
            <Text style={styles.noSessionsEmoji}>📅</Text>
            <Text style={styles.noSessionsTxt}>Aucune session pour l'instant</Text>
            <Text style={styles.noSessionsSub}>Démarrez une session depuis la fiche d'un livre</Text>
          </View>
        }
        ListHeaderComponent={<Header />}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  list: { paddingBottom: 40 },
  headerWrap: { gap: 14, paddingBottom: 4 },
  pageTitle: {
    fontFamily: FontFamily.bold, fontSize: FontSize['2xl'],
    color: Colors.textPrimary, paddingHorizontal: 20, paddingTop: 20,
  },
  profileCard: {
    backgroundColor: Colors.bgCard, borderRadius: 20, marginHorizontal: 16,
    padding: 20, alignItems: 'center', gap: 10,
    borderWidth: 1, borderColor: Colors.border,
  },
  profileName: {
    fontFamily: FontFamily.semiBold, fontSize: FontSize.lg, color: Colors.textPrimary,
  },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameInput: {
    backgroundColor: Colors.bgElevated, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8,
    fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.textPrimary,
    borderWidth: 1, borderColor: Colors.borderFocus, minWidth: 140,
  },
  saveBtn: {
    backgroundColor: Colors.majorelle, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  saveTxt: { fontFamily: FontFamily.bold, fontSize: FontSize.sm, color: '#FFF' },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  goalLbl: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textMuted },
  goalVal: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: Colors.gold },

  streakCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: Colors.terracotta + '18', marginHorizontal: 16,
    borderRadius: 18, padding: 18, borderWidth: 1, borderColor: Colors.terracotta + '40',
  },
  streakEmoji: { fontSize: 36 },
  streakVal: { fontFamily: FontFamily.bold, fontSize: FontSize.xl, color: Colors.terracotta },
  streakLbl: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary },

  statsGrid: { flexDirection: 'row', marginHorizontal: 16, gap: 10 },
  chartWrap: { marginHorizontal: 16 },

  sectionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 4,
  },
  secTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.md, color: Colors.textSecondary },
  secCount: {
    fontFamily: FontFamily.bold, fontSize: FontSize.sm, color: Colors.textMuted,
    backgroundColor: Colors.bgElevated, paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 10,
  },

  noSessions: { alignItems: 'center', paddingTop: 30, paddingHorizontal: 40, gap: 8 },
  noSessionsEmoji: { fontSize: 40 },
  noSessionsTxt: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textSecondary, textAlign: 'center' },
  noSessionsSub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center' },
});
