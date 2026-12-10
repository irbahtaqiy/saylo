# Saylo

**Saylo** ("Say + Sail") is a 100% free, zero-subscription, offline-first English mastery mobile app built with React Native (Expo SDK 58), Expo Router, TypeScript, and local SQLite / offline storage.

## Highlights
- **3-Pose 3D Mascot — Slo the Sky-Axolotl (`assets/mascot/`):** Collectible designer-vinyl companion with three bespoke 3D expressions (`wave`, `curious`, `celebrate`) floating over a Pure White + blurred Sky Blue (`#38BDF8`) & Hot Pink (`#D63694`) ambient aura, surrounded by orbiting words you have practiced.
- **Step-by-Step Mastery Path (`A1` / `A2` / `B1`):** Sequential learning roadmap with a circular **Mastery Ring**, calm 7-day activity rhythm (zero punitive streak dark patterns), Concept Micro-Guides featuring interactive clickable **Grammar Formula Strips**, and unlockable Achievement badges.
- **Live 3-Turn Conversational Scenes:** Side practice across *Cafe*, *Street*, *Airport*, *Work*, and *Cinema* with `Build`, `Type`, and `Speak` modes, animated **Live Acoustic Waveforms**, natural partner reactions to polite extras, and Stamped Scene Passes.
- **"About You" Personalized Onboarding:** Adapts level track, L1-aware **"Why?"** grammar notes (Indonesian, Japanese, Spanish, Portuguese, Vietnamese, Global), tone, and reading comfort text scale (`Standard`, `Large`, `Extra`) for every generation.
- **First-Principles Offline Engines (inspired by `build-your-own-x`):**
  - `src/engine/fsrs.ts`: Custom FSRS DSR spaced repetition scheduler with implicit telemetry grading.
  - `src/engine/grader.ts`: Natural-reply sliding-window Damerau-Levenshtein grader with contraction expansion, polite-extra detection, word-by-word diff pills, and specific error diagnosis.
  - `src/engine/search.ts`: Offline TF-IDF inverted index + Peter Norvig 1-edit typo-correcting Vault search.
  - `src/engine/personalizer.ts`: Content-based scene recommender, age reading-comfort defaults, and CEFR placement resolver.
  - `src/services/sound.ts` & `src/services/haptics.ts`: Zero-dependency Web Audio marimba chimes and tactile feedback respecting `prefers-reduced-motion`.

## Running Locally
```bash
npm install
npm test           # Run Vitest suite for core engines, curriculum, and offline store
npm run typecheck  # Strict TypeScript check
npm run web        # Preview in browser
npm run android    # Launch on Android emulator / Expo Go
npm run ios        # Launch on iOS simulator / Expo Go
```
