// ─── Maqra — AddBookModal component ─────────────────────────────────────────
// Modal form to add a new book. Display-only (props in / callbacks out).
// Opens image picker for cover photo.

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import { languageLabel } from '@/lib/rtl';
import type { Language, ReadingStatus, Book } from '@/types';

interface AddBookModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (book: Omit<Book, 'id' | 'addedAt'>) => void;
}

const LANGUAGES: Language[] = ['ar', 'fr', 'amazigh'];
const STATUSES: { value: ReadingStatus; label: string }[] = [
  { value: 'to-read', label: 'À lire' },
  { value: 'in-progress', label: 'En cours' },
  { value: 'finished', label: 'Terminé' },
];

export function AddBookModal({ visible, onClose, onAdd }: AddBookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [language, setLanguage] = useState<Language>('fr');
  const [status, setStatus] = useState<ReadingStatus>('to-read');
  const [coverUri, setCoverUri] = useState<string | undefined>();

  const reset = () => {
    setTitle('');
    setAuthor('');
    setTotalPages('');
    setLanguage('fr');
    setStatus('to-read');
    setCoverUri(undefined);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handlePickImage = async () => {
    // Request media library permissions
    const { status: perm } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm !== 'granted') {
      Alert.alert('Permission refusée', 'Accès à la galerie requis pour une photo de couverture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const { status: perm } = await ImagePicker.requestCameraPermissionsAsync();
    if (perm !== 'granted') {
      Alert.alert('Permission refusée', 'Accès caméra requis pour prendre une photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const handleAdd = () => {
    if (!title.trim()) {
      Alert.alert('Titre requis', 'Veuillez entrer le titre du livre.');
      return;
    }
    const pages = parseInt(totalPages, 10);
    if (isNaN(pages) || pages <= 0) {
      Alert.alert('Pages invalides', 'Entrez un nombre de pages valide.');
      return;
    }
    onAdd({
      title: title.trim(),
      author: author.trim(),
      totalPages: pages,
      currentPage: 0,
      language,
      status,
      rating: 0,
      coverUri,
    });
    reset();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Ajouter un livre</Text>
            <TouchableOpacity onPress={handleClose} accessibilityRole="button" accessibilityLabel="Fermer">
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {/* Cover photo */}
            <View style={styles.coverSection}>
              {coverUri ? (
                <TouchableOpacity onPress={handlePickImage}>
                  <Image source={{ uri: coverUri }} style={styles.coverPreview} />
                </TouchableOpacity>
              ) : (
                <View style={styles.coverPlaceholder}>
                  <Text style={styles.coverEmoji}>📚</Text>
                  <Text style={styles.coverPlaceholderText}>Photo de couverture</Text>
                </View>
              )}
              <View style={styles.coverButtons}>
                <TouchableOpacity style={styles.coverBtn} onPress={handleTakePhoto}>
                  <Text style={styles.coverBtnText}>📷 Caméra</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.coverBtn} onPress={handlePickImage}>
                  <Text style={styles.coverBtnText}>🖼 Galerie</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Title */}
            <View style={styles.field}>
              <Text style={styles.label}>Titre *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Titre du livre"
                placeholderTextColor={Colors.textMuted}
                returnKeyType="next"
                accessibilityLabel="Titre du livre"
              />
            </View>

            {/* Author */}
            <View style={styles.field}>
              <Text style={styles.label}>Auteur</Text>
              <TextInput
                style={styles.input}
                value={author}
                onChangeText={setAuthor}
                placeholder="Nom de l'auteur"
                placeholderTextColor={Colors.textMuted}
                returnKeyType="next"
                accessibilityLabel="Auteur"
              />
            </View>

            {/* Pages */}
            <View style={styles.field}>
              <Text style={styles.label}>Nombre de pages *</Text>
              <TextInput
                style={styles.input}
                value={totalPages}
                onChangeText={setTotalPages}
                placeholder="ex: 320"
                placeholderTextColor={Colors.textMuted}
                keyboardType="number-pad"
                returnKeyType="done"
                accessibilityLabel="Nombre de pages"
              />
            </View>

            {/* Language selector */}
            <View style={styles.field}>
              <Text style={styles.label}>Langue</Text>
              <View style={styles.optionRow}>
                {LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[styles.optionChip, language === lang && styles.optionChipActive]}
                    onPress={() => setLanguage(lang)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: language === lang }}
                  >
                    <Text style={[styles.optionText, language === lang && styles.optionTextActive]}>
                      {languageLabel(lang)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Status selector */}
            <View style={styles.field}>
              <Text style={styles.label}>Statut</Text>
              <View style={styles.optionRow}>
                {STATUSES.map((s) => (
                  <TouchableOpacity
                    key={s.value}
                    style={[styles.optionChip, status === s.value && styles.optionChipActive]}
                    onPress={() => setStatus(s.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: status === s.value }}
                  >
                    <Text style={[styles.optionText, status === s.value && styles.optionTextActive]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Add button */}
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd} accessibilityRole="button">
              <Text style={styles.addBtnText}>Ajouter à ma bibliothèque</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: Colors.bgModal,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
  },
  closeBtn: {
    fontSize: 20,
    color: Colors.textSecondary,
    padding: 4,
  },
  body: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  coverSection: {
    alignItems: 'center',
    gap: 12,
  },
  coverPreview: {
    width: 120,
    height: 180,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  coverPlaceholder: {
    width: 120,
    height: 180,
    borderRadius: 12,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  coverEmoji: { fontSize: 36 },
  coverPlaceholderText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  coverButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  coverBtn: {
    backgroundColor: Colors.bgElevated,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  coverBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  field: { gap: 6 },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  input: {
    backgroundColor: Colors.bgElevated,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionChipActive: {
    backgroundColor: Colors.majorelle,
    borderColor: Colors.majorelle,
  },
  optionText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  optionTextActive: {
    color: '#FFFFFF',
  },
  addBtn: {
    backgroundColor: Colors.majorelle,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  addBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: '#FFFFFF',
  },
});
