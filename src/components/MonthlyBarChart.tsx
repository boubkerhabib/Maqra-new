// ─── Maqra — MonthlyBarChart component ──────────────────────────────────────
// Animated bar chart showing books finished per month (last 6 months).
// Bars animate in with staggered withDelay(withTiming) — no external chart lib.

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import type { MonthStat } from '@/types';

interface MonthlyBarChartProps {
  data: MonthStat[];
  maxHeight?: number;
}

const BAR_COLORS = [
  Colors.majorelle,
  Colors.mint,
  Colors.terracotta,
  Colors.gold,
  Colors.majorelle,
  Colors.mint,
];

function AnimatedBar({
  stat,
  maxCount,
  index,
  maxHeight,
}: {
  stat: MonthStat;
  maxCount: number;
  index: number;
  maxHeight: number;
}) {
  const heightFraction = useSharedValue(0);
  const targetFraction = maxCount > 0 ? stat.count / maxCount : 0;

  useEffect(() => {
    heightFraction.value = withDelay(
      index * 80,
      withTiming(targetFraction, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [stat.count, maxCount]);

  const barStyle = useAnimatedStyle(() => ({
    height: heightFraction.value * maxHeight,
    minHeight: stat.count > 0 ? 4 : 0,
  }));

  return (
    <View style={styles.barColumn}>
      <Text style={styles.barCount}>{stat.count > 0 ? stat.count : ''}</Text>
      <View style={[styles.barTrack, { height: maxHeight }]}>
        <Animated.View
          style={[
            styles.bar,
            barStyle,
            { backgroundColor: BAR_COLORS[index % BAR_COLORS.length] },
          ]}
        />
      </View>
      <Text style={styles.barMonth}>{stat.month}</Text>
    </View>
  );
}

export function MonthlyBarChart({ data, maxHeight = 100 }: MonthlyBarChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Livres terminés par mois</Text>
      <View style={styles.chart}>
        {data.map((stat, i) => (
          <AnimatedBar
            key={stat.month + i}
            stat={stat}
            maxCount={maxCount}
            index={i}
            maxHeight={maxHeight}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barTrack: {
    width: '100%',
    backgroundColor: Colors.bgElevated,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderRadius: 6,
  },
  barCount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    height: 14,
  },
  barMonth: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
