// ─── Maqra — RingProgress component (Reanimated 4 compatible) ────────────────
// Anneau de progression animé SANS react-native-svg animé.
// Technique : deux demi-cercles (View) rotatifs — compatible Reanimated 4.
//
// Pourquoi ce changement ?
// Reanimated 4 a modifié l'API createAnimatedComponent et la compat avec
// react-native-svg est cassée sur Android. La technique "half-circle clip"
// est 100% React Native, performante et ne dépend d'aucune lib SVG.

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';

interface RingProgressProps {
  percent: number;      // 0–100
  size?: number;        // diamètre en px
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;       // texte centre
  sublabel?: string;    // texte sous le label
}

export function RingProgress({
  percent,
  size = 120,
  strokeWidth = 10,
  color = Colors.majorelle,
  trackColor = Colors.bgElevated,
  label,
  sublabel,
}: RingProgressProps) {
  // progress va de 0 à 1
  const progress = useSharedValue(0);

  // Animation au montage (sweep in)
  useEffect(() => {
    progress.value = withTiming(percent / 100, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animation sur changement de valeur (spring)
  useEffect(() => {
    progress.value = withSpring(percent / 100, {
      damping: 18,
      stiffness: 120,
    });
  }, [percent]);

  // ── Technique half-circle ────────────────────────────────────────────────
  // On découpe le cercle en deux moitiés (left / right).
  // Pour 0-50% : seule la moitié droite est visible, rotée de 0° à 180°.
  // Pour 50-100% : les deux moitiés sont visibles.

  // Rotation de la moitié droite : 0% → 0°, 50% → 180°
  const rightStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      Math.min(progress.value, 0.5), // clamp à 0.5 pour la moitié droite
      [0, 0.5],
      [0, 180]
    );
    return { transform: [{ rotate: `${rotate}deg` }] };
  });

  // Rotation de la moitié gauche : visible seulement après 50%
  const leftStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      Math.max(progress.value - 0.5, 0), // commence à 0.5
      [0, 0.5],
      [0, 180]
    );
    return { transform: [{ rotate: `${rotate}deg` }] };
  });

  // La moitié gauche n'est visible qu'au-delà de 50%
  const leftVisibleStyle = useAnimatedStyle(() => ({
    opacity: progress.value > 0.5 ? 1 : 0,
  }));

  const halfSize = size / 2;
  const inner = size - strokeWidth * 2;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* ── Piste (background ring) ──────────────────────────── */}
      <View
        style={[
          styles.track,
          {
            width: size,
            height: size,
            borderRadius: halfSize,
            borderWidth: strokeWidth,
            borderColor: trackColor,
          },
        ]}
      />

      {/* ── Moitié droite (0–180°) ───────────────────────────── */}
      <View
        style={[
          styles.halfContainer,
          { width: halfSize, height: size, left: halfSize },
        ]}
      >
        <Animated.View
          style={[
            styles.halfCircle,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderColor: color,
              // Masque la moitié gauche pour ne voir que la droite
              transform: [{ translateX: -halfSize }],
            },
            rightStyle,
          ]}
        />
      </View>

      {/* ── Moitié gauche (180–360°) ──────────────────────────── */}
      <Animated.View
        style={[
          styles.halfContainer,
          { width: halfSize, height: size, left: 0 },
          leftVisibleStyle,
        ]}
      >
        <Animated.View
          style={[
            styles.halfCircle,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderColor: color,
            },
            leftStyle,
          ]}
        />
      </Animated.View>

      {/* ── Texte central ────────────────────────────────────── */}
      {(label || sublabel) && (
        <View
          style={[
            styles.centre,
            {
              width: inner,
              height: inner,
              borderRadius: inner / 2,
            },
          ]}
        >
          {label && <Text style={styles.label}>{label}</Text>}
          {sublabel && <Text style={styles.sublabel}>{sublabel}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  halfContainer: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden', // clip la moitié invisible
  },
  halfCircle: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: 'transparent',
  },
  centre: {
    position: 'absolute',
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  sublabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs - 1,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
