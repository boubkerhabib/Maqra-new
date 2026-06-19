// ─── Maqra — ProfileAvatar component ────────────────────────────────────────
// Displays user avatar with a camera button overlay.
// Tapping opens image picker (camera or gallery).

import React from 'react';
import { View, Image, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

interface ProfileAvatarProps {
  avatarUri?: string;
  name: string;
  onPress: () => void;
}

export function ProfileAvatar({ avatarUri, name, onPress }: ProfileAvatarProps) {
  // First letter of name for placeholder
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Modifier la photo de profil"
      style={styles.container}
    >
      {/* Avatar */}
      {avatarUri ? (
        <Image source={{ uri: avatarUri }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]}>
          <Text style={styles.initial}>{initial}</Text>
        </View>
      )}

      {/* Camera badge overlay */}
      <View style={styles.cameraBadge}>
        <Text style={styles.cameraIcon}>📷</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: Colors.majorelle,
  },
  placeholder: {
    backgroundColor: Colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: FontFamily.bold,
    fontSize: 36,
    color: Colors.majorelle,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.bgCard,
    borderWidth: 2,
    borderColor: Colors.majorelle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: {
    fontSize: 14,
  },
});
