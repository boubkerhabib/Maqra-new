// ─── Maqra — RTL Helpers ────────────────────────────────────────────────────
// RTL is applied per-component based on the book's language.
// We do NOT use I18nManager.forceRTL globally because the app mixes
// Arabic (RTL), French (LTR), and Amazigh (LTR).

import type { Language } from '@/types';
import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Returns true if the given language is written right-to-left.
 */
export function isRTL(language: Language): boolean {
  return language === 'ar';
}

/**
 * Returns TextStyle overrides for RTL text rendering.
 * Apply to <Text> components displaying book titles / author names in Arabic.
 */
export function rtlTextStyle(language: Language): TextStyle {
  if (!isRTL(language)) return {};
  return {
    writingDirection: 'rtl',
    textAlign: 'right',
  };
}

/**
 * Returns a ViewStyle that reverses flex direction for RTL layouts.
 * Apply to <View> containers that should flow right-to-left.
 */
export function rtlRowStyle(language: Language): ViewStyle {
  if (!isRTL(language)) return {};
  return {
    flexDirection: 'row-reverse',
  };
}

/**
 * Returns the display label for a language code.
 */
export function languageLabel(language: Language): string {
  switch (language) {
    case 'ar':
      return 'عربي';
    case 'fr':
      return 'FR';
    case 'amazigh':
      return 'ⴰⵎⴰⵣⵉⵖ';
  }
}
