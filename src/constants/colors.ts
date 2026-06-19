// ─── Maqra — Palette Couleurs Premium ───────────────────────────────────────
// Inspirée du Maroc la nuit : ciel de Fès, zellige indigo, or des lanternes.
// Palette "Nuit Marocaine" — dark mode premium.

export const Colors = {
  // ── Fonds ──────────────────────────────────────────────────────────────────
  bg:          '#080B14',   // Nuit profonde (quasi-noir bleuté)
  bgCard:      '#0F1220',   // Surface carte
  bgElevated:  '#161929',   // Surface surélevée
  bgModal:     '#0C0F1C',   // Fond modal
  bgInput:     '#1A1E30',   // Fond champ texte

  // ── Marques / Accents ──────────────────────────────────────────────────────
  majorelle:   '#6366F1',   // Indigo vif — Bleu Majorelle revisité
  majorelleLight: '#818CF8',// Variante claire
  majorelleDim:'#6366F115', // Variante très transparente

  terracotta:  '#F97316',   // Orange brûlé — terracotta lumineux
  terracottaDim:'#F9731618',

  mint:        '#10B981',   // Émeraude — menthe saturée
  mintDim:     '#10B98118',

  gold:        '#F59E0B',   // Or miel — lanternes de Marrakech
  goldDim:     '#F59E0B18',

  rose:        '#EC4899',   // Accent rose — zelliges roses
  roseDim:     '#EC489918',

  // ── Texte ──────────────────────────────────────────────────────────────────
  textPrimary:   '#F1F5F9', // Blanc cassé — très lisible
  textSecondary: '#94A3B8', // Gris bleu doux
  textMuted:     '#475569', // Très atténué
  textInverse:   '#080B14', // Pour texte sur fond clair

  // ── Bordures ───────────────────────────────────────────────────────────────
  border:      '#1E2440',   // Bordure subtile
  borderActive:'#6366F1',   // Bordure active / focus
  borderFocus: '#6366F1',

  // ── Statuts livres ─────────────────────────────────────────────────────────
  statusToRead:     '#6366F1',  // Indigo = À lire
  statusInProgress: '#F59E0B',  // Or = En cours
  statusFinished:   '#10B981',  // Émeraude = Terminé

  // ── Badges langue ──────────────────────────────────────────────────────────
  langAr:      '#F97316',   // Terracotta = arabe
  langFr:      '#6366F1',   // Indigo = français
  langAmazigh: '#10B981',   // Menthe = amazigh

  // ── Étoiles ────────────────────────────────────────────────────────────────
  starFilled:  '#F59E0B',
  starEmpty:   '#1E2440',

  // ── Overlay ────────────────────────────────────────────────────────────────
  overlay:     'rgba(8, 11, 20, 0.88)',

  // ── Gradients (valeurs pour LinearGradient si besoin futur) ───────────────
  gradientStart: '#6366F1',
  gradientEnd:   '#8B5CF6',

} as const;

export type ColorKey = keyof typeof Colors;
