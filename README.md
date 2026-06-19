# مقرأ — Maqra

> **Bibliothèque personnelle intelligente** — une application mobile qui transforme votre smartphone en bibliothèque marocaine. Cataloguez vos livres, suivez votre progression et visualisez vos statistiques. 100 % local, sans API externe.

---

## Captures d'écran

| Bibliothèque | Détail livre | Statistiques |
|---|---|---|
| FlatList + anneau objectif | Timer + anneau progression | Stats + graphique mensuel |

---

## Architecture du projet

```
src/
├── app/
│   ├── _layout.tsx              ← Root: chargement polices + GestureHandlerRootView
│   └── (tabs)/
│       ├── _layout.tsx          ← Navigateur d'onglets
│       ├── index.tsx            ← Écran 1 : Bibliothèque / Tableau de bord
│       ├── book/[id].tsx        ← Écran 2 : Détail du livre & session de lecture
│       └── stats.tsx            ← Écran 3 : Statistiques & Profil
│
├── components/          ← AFFICHAGE UNIQUEMENT (props in / JSX out, zéro logique métier)
│   ├── BookCard.tsx     ← Carte livre avec animation FadeInDown + support RTL
│   ├── RingProgress.tsx ← Anneau SVG animé (Reanimated 4 withSpring/withTiming)
│   ├── StatBadge.tsx    ← Carte statistique (icône + valeur + label)
│   ├── FilterBar.tsx    ← Barre de recherche + chips filtres statut/langue
│   ├── StarRating.tsx   ← Évaluation 5 étoiles (interactif ou lecture seule)
│   ├── TimerDisplay.tsx ← Chronomètre MM:SS avec animation pulse + boutons
│   ├── MonthlyBarChart.tsx ← Graphique barres animé (withDelay staggered)
│   ├── SessionHistoryItem.tsx ← Ligne historique avec animation SlideInRight
│   ├── ProfileAvatar.tsx     ← Avatar avec badge caméra
│   └── AddBookModal.tsx      ← Formulaire ajout livre (caméra + galerie)
│
├── store/
│   └── useLibraryStore.ts   ← Store Zustand (persist middleware + AsyncStorage)
│
├── lib/                     ← Fonctions pures, zéro effet de bord
│   ├── calculations.ts      ← progression, streak, stats, formatDuration
│   ├── storage.ts           ← Adaptateur AsyncStorage pour Zustand persist
│   └── rtl.ts               ← Helpers RTL par composant (arabe)
│
├── hooks/
│   ├── useReadingTimer.ts   ← Chronomètre de session (setInterval + nettoyage)
│   └── useBookFilters.ts    ← Filtres/recherche (useMemo sur la liste de livres)
│
├── constants/
│   ├── colors.ts            ← Palette Zellige (Majorelle, terracotta, menthe)
│   └── typography.ts        ← Familles et tailles de police
│
└── types/
    └── index.ts             ← Types TypeScript partagés (Book, ReadingSession, UserProfile)
```

### Principe de séparation UI / Logique

| Couche | Responsabilité | Peut contenir |
|---|---|---|
| `components/` | Affichage pur | JSX, styles, animations déclaratives |
| `hooks/` | Logique locale | `useState`, `useEffect`, `useMemo` |
| `store/` | État global | Zustand state + actions |
| `lib/` | Calculs purs | Fonctions sans effet de bord |

---

## Workflow Vibe Coding

### Ce qui a été généré par Stitch
- Design général et palette couleurs (inspiration Zellige marocain)
- Structure visuelle des écrans (layouts, hiérarchie)
- Identité visuelle : bleu Majorelle #4169E1, terracotta #C1440E, vert menthe #3EB489

### Ce qui a été écrit manuellement
- **Toute la logique métier** : store Zustand, calculs (progression, streak, stats), persistance AsyncStorage
- **Hooks** : `useReadingTimer` (setInterval + cleanup), `useBookFilters` (useMemo)
- **Lib** : `calculations.ts` (formules explicables ligne par ligne), `rtl.ts` (RTL par composant)
- **Animations Reanimated 4** : `withSpring`, `withTiming`, `withDelay`, `withRepeat`
- **Gestion caméra/galerie** : expo-image-picker avec gestion des permissions
- **Support RTL** : appliqué par composant sur les champs `writingDirection: 'rtl'`

---

## Instructions d'installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-compte/Maqra-new.git
cd Maqra-new

# 2. Installer les dépendances
npm install

# 3. Lancer l'application
npx expo start

# Sur Android (device physique recommandé)
npx expo start --android
```

### Dépendances principales

| Package | Version | Usage |
|---|---|---|
| `expo` | ~56.0.12 | SDK principal |
| `expo-router` | ~56.2.11 | Navigation file-based |
| `zustand` | latest | État global |
| `@react-native-async-storage/async-storage` | SDK56 | Persistance locale |
| `react-native-reanimated` | 4.3.1 | Animations 60fps |
| `react-native-svg` | SDK56 | Anneau SVG |
| `expo-camera` | SDK56 | Photo couverture/profil |
| `expo-image-picker` | SDK56 | Galerie + caméra |
| `expo-haptics` | SDK56 | Retour haptique timer |
| `@expo-google-fonts/outfit` | latest | Police latine |
| `@expo-google-fonts/cairo` | latest | Police arabe |

---

## Fonctionnalités

### Écran 1 — Bibliothèque
- Anneau de progression animé (objectif annuel configurable)
- FlatList de livres avec animation FadeInDown staggerée
- Filtres par statut (À lire / En cours / Terminé) et langue (ar/fr/amazigh)
- Recherche full-text par titre et auteur
- FAB pour ajouter un livre (formulaire modal avec photo de couverture)

### Écran 2 — Détail & Session
- Anneau de progression animé (page actuelle / total)
- Mise à jour de la page → animation withSpring
- Chronomètre de session avec retour haptique (Start/Pause/Stop)
- Auto-passage en statut "Terminé" quand currentPage ≥ totalPages
- Évaluation par étoiles
- Suppression du livre + toutes ses sessions

### Écran 3 — Statistiques & Profil
- Photo de profil (caméra ou galerie) persistée localement
- Nom et objectif annuel éditables en tap
- Grille de statistiques : livres totaux, terminés, pages lues, temps total
- Streak de jours consécutifs de lecture
- Graphique barres animé (6 derniers mois, sans librairie externe)
- Historique des sessions avec animation SlideInRight
- Suppression de session par appui long

---

## Support RTL (Arabe)

Le support RTL est appliqué **par composant**, non globalement :

```typescript
// lib/rtl.ts
export function rtlTextStyle(language: Language): TextStyle {
  if (language !== 'ar') return {};
  return { writingDirection: 'rtl', textAlign: 'right' };
}
```

Cela permet de mélanger livres en arabe, français et amazigh dans la même liste sans forcer `I18nManager.forceRTL`.

---

## Animations Reanimated 4

| Composant | Animation | API |
|---|---|---|
| `RingProgress` | Sweep arc sur mount | `withTiming(Easing.cubic)` |
| `RingProgress` | Spring sur mise à jour page | `withSpring(damping:18)` |
| `TimerDisplay` | Pulse glow pendant session | `withRepeat(withSequence(...))` |
| `MonthlyBarChart` | Barres staggerées | `withDelay(i*80, withTiming(...))` |
| `BookCard` | Apparition liste | `FadeInDown.delay(i*60).springify()` |
| `SessionHistoryItem` | Glissement | `SlideInRight.delay(i*50).springify()` |
