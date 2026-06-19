// ─── Maqra — TimerDisplay redesign ───────────────────────────────────────────
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withTiming, withSequence,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import { formatStopwatch } from '@/lib/calculations';
import type { TimerState } from '@/hooks/useReadingTimer';

interface TimerDisplayProps {
  elapsed: number;
  timerState: TimerState;
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
}

export function TimerDisplay({ elapsed, timerState, onStart, onPause, onStop }: TimerDisplayProps) {
  const glow = useSharedValue(0.6);

  useEffect(() => {
    if (timerState === 'running') {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 900 }), withTiming(0.6, { duration: 900 })),
        -1, false,
      );
    } else {
      glow.value = withTiming(0.6, { duration: 300 });
    }
  }, [timerState]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  const isRunning = timerState === 'running';
  const isPaused = timerState === 'paused';

  return (
    <View style={styles.container}>
      {/* Clock */}
      <View style={styles.clockWrap}>
        {/* Pulsing dot indicator */}
        <Animated.View style={[styles.dot, dotStyle,
          { backgroundColor: isRunning ? Colors.mint : Colors.textMuted }]} />
        <Text style={[styles.clock, isRunning && styles.clockActive]}>
          {formatStopwatch(elapsed)}
        </Text>
        <Text style={styles.clockState}>
          {timerState === 'idle' ? 'Appuyez sur Démarrer' :
           timerState === 'running' ? 'Session en cours' : 'En pause'}
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.btnRow}>
        {timerState === 'idle' && (
          <TouchableOpacity style={[styles.btn, styles.btnStart]} onPress={onStart}
            accessibilityRole="button" accessibilityLabel="Démarrer">
            <Text style={styles.btnIco}>▶</Text>
            <Text style={styles.btnTxt}>Démarrer</Text>
          </TouchableOpacity>
        )}
        {timerState === 'running' && (
          <>
            <TouchableOpacity style={[styles.btn, styles.btnPause]} onPress={onPause}
              accessibilityRole="button" accessibilityLabel="Pause">
              <Text style={styles.btnIco}>⏸</Text>
              <Text style={styles.btnTxt}>Pause</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnStop]} onPress={onStop}
              accessibilityRole="button" accessibilityLabel="Arrêter">
              <Text style={styles.btnIco}>⏹</Text>
              <Text style={styles.btnTxt}>Stop</Text>
            </TouchableOpacity>
          </>
        )}
        {timerState === 'paused' && (
          <>
            <TouchableOpacity style={[styles.btn, styles.btnStart]} onPress={onStart}
              accessibilityRole="button" accessibilityLabel="Reprendre">
              <Text style={styles.btnIco}>▶</Text>
              <Text style={styles.btnTxt}>Reprendre</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnStop]} onPress={onStop}
              accessibilityRole="button" accessibilityLabel="Terminer">
              <Text style={styles.btnIco}>⏹</Text>
              <Text style={styles.btnTxt}>Terminer</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgCard,
    borderRadius: 22,
    padding: 22,
    gap: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  clockWrap: { alignItems: 'center', gap: 6 },
  dot: {
    width: 8, height: 8, borderRadius: 4, marginBottom: 2,
  },
  clock: {
    fontFamily: FontFamily.bold,
    fontSize: 44,
    color: Colors.textSecondary,
    letterSpacing: 6,
  },
  clockActive: { color: Colors.mint },
  clockState: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  btnRow: { flexDirection: 'row', gap: 12 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
  },
  btnStart: { backgroundColor: Colors.mint },
  btnPause: { backgroundColor: Colors.gold },
  btnStop: { backgroundColor: Colors.terracotta },
  btnIco: { fontSize: 14, color: '#FFF' },
  btnTxt: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: '#FFF' },
});
