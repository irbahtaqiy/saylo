# Saylo Design System (DESIGN.md)

## Reference Benchmark Lineage
Synthesized from Apple Design Award winners and modern product design leaders:
- **Gentler Streak & Tiimo:** Calm progress tracking via a circular **Mastery Ring** and a **7-Day Calm Activity Rhythm** strip (celebrates consistency without Duolingo-style streak guilt or dark patterns).
- **Finch & CapWords:** Multi-expression 3D companion (**Slo the Sky-Axolotl**) across 3 custom designer-vinyl poses (`wave`, `curious`, `celebrate`) + collectible achievement emblems.
- **LingoDeer & Things 3:** Interactive clickable **Grammar Formula Strip** (`Subject + am / is / are + adjective`) turning dry grammar text into tactile color-coded blocks.
- **Speak AI & ELSA Speak:** GPU-animated **Live Acoustic Waveform** (`LiveWaveform`) pulsing during spoken tips, partner dialogue, and voice shadowing, paired with encouraging word-by-word diff pills (`WordDiffStrip`).
- **LookUp & Flighty:** Oversized editorial word cards with IPA phonetics and calm FSRS memory-recall meters in Vault, plus Stamped Scene Passes for real-world dialogues.
- **Emil Kowalski Motion Craft:** Strong custom easing (`cubic-bezier(0.23, 1, 0.32, 1)`), fast `<240ms` scale-from-`0.97` reveals (`MotionReveal`), non-uniform choreography, tactile `0.97` press response, and unified audio + haptic micro-feedback respecting `prefers-reduced-motion`.

## Multi-Expression 3D Mascot (`assets/mascot/`)
- `slo.png`: Friendly waving 3D designer-vinyl Sky-Axolotl (pearlescent blush-white clay body, `#D63694` hot-pink feathery axolotl gill frills, `#38BDF8` sky-blue sailor scarf, crisp white origami paper-boat hat, starlight eyes).
- `slo-curious.png`: Thoughtful tutor pose (paw resting on chin) for Concept Micro-Guides, Hints, and gentle error coaching.
- `slo-celebrate.png`: Joyful leaping pose with both paws raised and smiling `^ ^` eyes for correct answers, Achievements Unlocked, and Stamped Scene Passes.

## Pure White + Blurred Sky Blue & `#D63694` Hot Pink Aura Palette (WCAG AA/AAA Verified)
- **Canvas & Surfaces:** Pure crisp white (`#FFFFFF`) canvas, airy sky-tinted secondary surfaces (`#F0F8FF`), and frosted glass cards (`rgba(255, 255, 255, 0.82)`).
- **Atmosphere:** Ethereal blurred Sky Blue (`#38BDF8` / `#0EA5E9`) and signature `#D63694` Hot Pink radial blooms behind 3D Slo and frosted cards.
- **Signature Restraint:** Hot Pink (`#D63694`) lives organically in the ambient aura, 3D Slo's gill frills, the wordmark period (`Saylo.`), active tab underlines, progress ring tips, and milestone sparks — never dominating action buttons.
- **Harmonious Primary CTAs:** Luminous Azure-Sky gradient (`#0277BD` -> `#0369A1` with `#FFFFFF` ink in Light Mode, `>= 4.80:1` WCAG AA; `#38BDF8` -> `#5CC8FF` with `#051928` ink in Dark Mode, `>= 8.33:1` WCAG AAA).
