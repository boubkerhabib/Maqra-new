// ─── Maqra — useReadingTimer hook ───────────────────────────────────────────
// Manages the stopwatch for a reading session.
// State: elapsed seconds, running/paused status.
// The timer uses setInterval stored in a ref so it is properly cleaned up.

import { useState, useRef, useEffect, useCallback } from 'react';
import * as Haptics from 'expo-haptics';

export type TimerState = 'idle' | 'running' | 'paused';

interface UseReadingTimerResult {
  elapsed: number;        // seconds elapsed since start
  timerState: TimerState;
  start: () => void;
  pause: () => void;
  stop: () => number;    // returns final elapsed seconds and resets
  reset: () => void;
}

export function useReadingTimer(): UseReadingTimerResult {
  const [elapsed, setElapsed] = useState(0);
  const [timerState, setTimerState] = useState<TimerState>('idle');

  // intervalRef holds the setInterval ID so we can clear it
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clear the interval helper — avoids duplication
  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Cleanup on unmount: avoid memory leaks / state updates after unmount
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const start = useCallback(() => {
    if (timerState === 'running') return;
    // Light haptic feedback to confirm start
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimerState('running');
    // Tick every second: increment elapsed by 1
    intervalRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
  }, [timerState]);

  const pause = useCallback(() => {
    if (timerState !== 'running') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearTimer();
    setTimerState('paused');
  }, [timerState, clearTimer]);

  /**
   * Stop the timer, return the final elapsed seconds, and reset to 0.
   * The caller (book detail screen) is responsible for saving the session.
   */
  const stop = useCallback((): number => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    clearTimer();
    const finalElapsed = elapsed; // capture before reset
    setElapsed(0);
    setTimerState('idle');
    return finalElapsed;
  }, [elapsed, clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setElapsed(0);
    setTimerState('idle');
  }, [clearTimer]);

  return { elapsed, timerState, start, pause, stop, reset };
}
