// ─── Maqra — StarRating component ───────────────────────────────────────────
// Displays 5 tappable stars. Supports read-only mode.

import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Colors } from '@/constants/colors';

interface StarRatingProps {
  rating: number;         // 0–5
  onRate?: (r: number) => void;
  size?: number;
  readOnly?: boolean;
}

export function StarRating({ rating, onRate, size = 24, readOnly = false }: StarRatingProps) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= rating;
        return (
          <TouchableOpacity
            key={star}
            disabled={readOnly}
            onPress={() => onRate?.(star)}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel={`${star} étoile${star > 1 ? 's' : ''}`}
          >
            <Text style={{ fontSize: size, color: filled ? Colors.starFilled : Colors.starEmpty }}>
              {filled ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
  },
});
