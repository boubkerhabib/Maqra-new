// ─── Maqra — Typography ─────────────────────────────────────────────────────
// Cairo for Arabic text (RTL-ready), Outfit for Latin

export const FontFamily = {
  // Outfit — geometric, modern Latin
  regular: 'Outfit-Regular',
  medium: 'Outfit-Medium',
  semiBold: 'Outfit-SemiBold',
  bold: 'Outfit-Bold',

  // Cairo — beautiful Arabic-first typeface
  arabicRegular: 'Cairo-Regular',
  arabicSemiBold: 'Cairo-SemiBold',
  arabicBold: 'Cairo-Bold',
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 30,
  '3xl': 38,
} as const;

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;
