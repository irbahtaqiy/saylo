# Saylo

**Saylo** ("Say + Sail") is a 100% free, zero-subscription, offline-first English learning mobile app built with React Native (Expo), TypeScript, and local SQLite.

## Highlights
- **Pulau Saylo (Isometric Learning World):** Every CEFR topic unit (A1 to B1) is a landmark on your miniature island. Completing lessons constructs and lights up each building; fading FSRS vocabulary dims its lantern until a 1-minute Smart Review relights it.
- **Slo (Origami Paper-Boat Sky-Sailor):** A unique companion that evolves across 4 stages (*Paper Fold*, *Wind Catcher*, *Sky Sailor*, *Island Navigator*) while orbiting the actual English words you have practiced.
- **"About You" Personalized Onboarding:** Adapts landmark order, L1 grammar interference tips (Indonesian, Japanese, Spanish, Portuguese, Vietnamese, Global), companion tone, and reading comfort text scale (`Standard`, `Large`, `Extra Large`) for every generation.
- **First-Principles Engines (inspired by `build-your-own-x`):**
  - `src/engine/fsrs.ts`: Custom FSRS DSR spaced repetition engine with implicit telemetry grading.
  - `src/engine/grader.ts`: Contraction-aware Damerau-Levenshtein typo-tolerant grader with short grammar-word protection.
  - `src/engine/search.ts`: Offline TF-IDF inverted index + Peter Norvig 1-edit auto-correcting phrasebook search.
  - `src/engine/personalizer.ts`: Content-based landmark recommender and age/CEFR adapter.
  - `src/engine/isometric.ts`: 2D isometric projection/unprojection math, Painter's Algorithm sorting, and golden-angle phyllotaxis word-orbit layout.

## Running Locally
```bash
npm install
npm test           # Run Vitest suite for core engines & curriculum integrity
npm run typecheck  # Strict TypeScript check
npm run web        # Preview in browser
npm run android    # Launch on Android emulator / Expo Go
npm run ios        # Launch on iOS simulator / Expo Go
```
