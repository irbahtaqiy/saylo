# Saylo Design System (DESIGN.md)

## Product Mechanism & Anti-Duolingo Architecture
- **What Saylo Does:** Real-life English rehearsal studio. Instead of chapters, unit trees, hearts, and XP dashboards, learners enter **5 Live 3-Turn Conversations** (*Cafe*, *Street*, *Airport*, *Work*, *Cinema*) and rehearse speaking, typing, or building natural replies back-and-forth with a local partner, 100% free and offline.
- **3-Surface Minimalist Topology:**
  1. **Stage (`/`)**: One serene full-screen editorial Moment Card with a whisper-clean scene selector strip, live opening audio waveform, sculpted Hot Pink **Slo**, and ONE unmistakable Hot Pink primary trigger (`Step into scene`).
  2. **Live Dialogue Stage (`/scene/[id]`)**: Turn-by-turn conversational canvas with 1-tap mode switch (`Speak` / `Type` / `Build`), inline typo-tolerant Damerau-Levenshtein feedback, L1-aware **"Why?"** micro-notes, and a minimalist **Scene Pass Stamp** on completion.
  3. **Vault (`/vault`) + You (`/profile`)**: Unified offline TF-IDF + Norvig auto-correcting phrasebook with inline FSRS recall strip, plus a clean Swiss-ruled Stamped Scenes passport & reading comfort panel.

## 65-25-10 Unexpected Signature Palette (WCAG AA/AAA Verified)
- **65% Stark Pure White (`#FFFFFF`)**: Gallery-clean canvas, zero grey-card clutter, radical whitespace.
- **25% Airy Sky Blue (`#D8F0FF` sky atmosphere, `#E8F5FF` quiet surfaces, `#5CC8FF` sky waves & secondary controls, `#026AA2` calm links)**: Calm, open-air structure.
- **10% Unexpected Electric Hot Pink (`#D81470` accessible action fill with `#FFFFFF` at 5.05:1+, `#FF2A8F` visual sparks)**: Reserved strictly as Saylo's unmistakable surprise signature:
  - The crisp period in `Saylo.`
  - The 2px underline beneath the active scene tab
  - The sculpted Hot Pink **Slo** mascot floating in the pale Sky Blue wash
  - The single primary action CTA per screen (`Step into scene` / `Send reply`)

## Typography
- **Web Display & UI Face:** `Plus Jakarta Sans` (loaded cleanly with instant `System` offline fallback), tight `-0.03em` tracking on headings, zero tracked ALL-CAPS eyebrow labels.
