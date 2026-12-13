import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import type { SayloPalette } from '../../theme/tokens';
import type { SrsCard } from '../../types/saylo';

export type SloMood = 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';

interface SloCompanionProps {
  cards?: SrsCard[];
  palette: SayloPalette;
  mood?: SloMood;
  size?: 'hero' | 'medium' | 'compact';
  showOrbit?: boolean;
  message?: string;
  speechBubble?: string;
  isSpeaking?: boolean;
  onPress?: () => void;
}

// 100% solid opaque palette — ZERO url(#) SVG references (impossible to render transparent!)
const SKY_MAIN = '#38BDF8';
const SKY_LIGHT = '#7DD3FC';
const SKY_WING = '#0284C7';
const SKY_SHADOW = '#0EA5E9';
const FACE_ICE = '#F4FAFF';
const PINK_MAIN = '#FF2E93';
const PINK_SOFT = '#FF6DB5';
const PINK_DEEP = '#C8146B';
const OBSIDIAN = '#0B1220';

interface RigPose {
  hopY: number;
  breathScaleX: number;
  breathScaleY: number;
  headTilt: number;
  headBobY: number;
  leftWingAngle: number;
  rightWingAngle: number;
  pupilX: number;
  pupilY: number;
  blink: number; // 0 = open, 1 = closed
  jawOpen: number; // 0 = closed, 1 = wide open
  crestAngle: number;
  tailAngle: number;
  leftFootY: number;
  rightFootY: number;
  rippleProgress: number; // 0 = hidden, 0..1 expanding
}

const DEFAULT_POSE: RigPose = {
  hopY: 0,
  breathScaleX: 1,
  breathScaleY: 1,
  headTilt: 0,
  headBobY: 0,
  leftWingAngle: 0,
  rightWingAngle: 0,
  pupilX: 0,
  pupilY: 0,
  blink: 0,
  jawOpen: 0,
  crestAngle: 0,
  tailAngle: 0,
  leftFootY: 0,
  rightFootY: 0,
  rippleProgress: 0,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Full-body articulated lineless Sky-Owl / Cloud-Chick hero character.
 * Every limb, eyelid, pupil, wing, crest, tail, foot, and beak jaw moves
 * independently via real 60fps skeletal rig kinematics — never just rocking a static SVG.
 */
function SloArticulatedRig({
  pose,
  mood,
  sizePx,
}: {
  pose: RigPose;
  mood: SloMood;
  sizePx: number;
}) {
  const isHappySquint =
    (mood === 'celebrate' || mood === 'happy') && pose.jawOpen > 0.25;
  const isWink = mood === 'encourage' && pose.blink < 0.2;
  const shadowScale = clamp(1 - Math.abs(pose.hopY) / 48, 0.55, 1.05);

  // Eyelid height covers eyes smoothly during organic blinks
  const lidHeight = pose.blink * 26;
  const lowerJawDrop = pose.jawOpen * 10;

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 200 206"
      fill="none"
      accessibilityLabel={`Slo living mascot (${mood})`}
    >
      {/* Dynamic floor shadow reacting to real jump height */}
      <Ellipse
        cx={100}
        cy={193}
        rx={44 * shadowScale}
        ry={7 * shadowScale}
        fill={OBSIDIAN}
        opacity={0.12 * shadowScale}
      />

      {/* Expanding Hot-Pink sound-ring ripple on tap */}
      {pose.rippleProgress > 0.01 && pose.rippleProgress < 0.99 ? (
        <Circle
          cx={100}
          cy={112}
          r={48 + pose.rippleProgress * 46}
          stroke={PINK_MAIN}
          strokeWidth={3 * (1 - pose.rippleProgress)}
          opacity={0.55 * (1 - pose.rippleProgress)}
        />
      ) : null}

      {/* Root Hop & Squash-Stretch Group */}
      <G
        transform={`translate(100, ${172 + pose.hopY}) scale(${pose.breathScaleX}, ${pose.breathScaleY}) translate(-100, -172)`}
      >
        {/* LAYER 1: Articulated Back Tail Feather (tucked cleanly behind lower hip) */}
        <G transform={`rotate(${pose.tailAngle}, 58, 154)`}>
          <Path
            d="M 60 151 C 42 152, 31 146, 29 138 C 39 137, 49 141, 62 146 Z"
            fill={SKY_WING}
          />
          <Path
            d="M 59 156 C 43 160, 34 156, 33 149 C 43 148, 51 151, 61 153 Z"
            fill={SKY_SHADOW}
          />
        </G>

        {/* LAYER 2: Articulated Left & Right Feet (tap dance & tuck during hop) */}
        <G transform={`translate(0, ${pose.leftFootY})`}>
          <Path
            d="M 80 166 L 80 182"
            stroke={OBSIDIAN}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Path
            d="M 70 183 C 74 179, 84 179, 88 183"
            stroke={OBSIDIAN}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </G>
        <G transform={`translate(0, ${pose.rightFootY})`}>
          <Path
            d="M 120 166 L 120 182"
            stroke={OBSIDIAN}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Path
            d="M 112 183 C 116 179, 126 179, 130 183"
            stroke={OBSIDIAN}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </G>

        {/* LAYER 3: Articulated Left Wing (shoulder pivot 52, 114) */}
        <G transform={`rotate(${pose.leftWingAngle}, 52, 114)`}>
          <Path
            d="M 56 104 C 36 108, 22 126, 26 146 C 30 158, 46 156, 56 140 C 60 132, 60 116, 56 104 Z"
            fill={SKY_WING}
          />
          <Path
            d="M 46 120 C 37 127, 34 136, 37 145"
            stroke={SKY_LIGHT}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </G>

        {/* LAYER 4: Articulated Right Wing — Waves Hello & Flaps (shoulder pivot 148, 114) */}
        <G transform={`rotate(${pose.rightWingAngle}, 148, 114)`}>
          <Path
            d="M 144 104 C 164 108, 178 126, 174 146 C 170 158, 154 156, 144 140 C 140 132, 140 116, 144 104 Z"
            fill={SKY_WING}
          />
          <Path
            d="M 154 120 C 163 127, 166 136, 163 145"
            stroke={SKY_LIGHT}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </G>

        {/* LAYER 5: Plump Breathing Sky-Blue Torso & Cozy Ice-White Belly */}
        <Path
          d="M 100 50 C 138 50, 156 80, 156 118 C 156 154, 134 172, 100 172 C 66 172, 44 154, 44 118 C 44 80, 62 50, 100 50 Z"
          fill={SKY_MAIN}
        />
        {/* Cozy round Ice-White belly patch */}
        <Ellipse cx={100} cy={138} rx={36} ry={28} fill={FACE_ICE} />
        {/* Subtle playful belly feather scallop dots */}
        <Path
          d="M 86 136 Q 91 141 96 136 M 104 136 Q 109 141 114 136"
          stroke={SKY_LIGHT}
          strokeWidth={2.8}
          strokeLinecap="round"
          opacity={0.75}
        />

        {/* LAYER 6: Independently Articulated Head Group (neck pivot 100, 104) */}
        <G
          transform={`translate(0, ${pose.headBobY}) rotate(${pose.headTilt}, 100, 104)`}
        >
          {/* Bouncy Twin Hot-Pink Crest Feathers (secondary spring pivot 100, 46) */}
          <G transform={`rotate(${pose.crestAngle}, 100, 46)`}>
            <Path
              d="M 94 48 C 86 26, 98 14, 110 24 C 106 32, 102 40, 100 48 Z"
              fill={PINK_MAIN}
            />
            <Path
              d="M 103 48 C 107 31, 120 26, 125 35 C 119 40, 112 44, 106 49 Z"
              fill={PINK_SOFT}
            />
          </G>

          {/* Rounded Sky-Blue Head Dome */}
          <Ellipse cx={100} cy={82} rx={52} ry={43} fill={SKY_MAIN} />
          {/* Luminous Crown Highlight Arc */}
          <Path
            d="M 72 52 C 86 44, 114 44, 128 52"
            stroke={SKY_LIGHT}
            strokeWidth={6}
            strokeLinecap="round"
          />

          {/* Iconic Heart-Shaped Ice-White Owl-Chick Face Mask */}
          <Path
            d="M 100 66 C 90 54, 60 56, 58 80 C 56 102, 74 118, 100 118 C 126 118, 144 102, 142 80 C 140 56, 110 54, 100 66 Z"
            fill={FACE_ICE}
          />

          {/* Soft Rosy Hot-Pink Cheeks */}
          <Ellipse cx={67} cy={97} rx={8.5} ry={4.8} fill={PINK_SOFT} opacity={0.48} />
          <Ellipse cx={133} cy={97} rx={8.5} ry={4.8} fill={PINK_SOFT} opacity={0.48} />

          {/* EXPRESSIVE EYES WITH REAL GAZE TRACKING & SMOOTH EYELIDS */}
          {isHappySquint ? (
            <G>
              <Path
                d="M 70 86 Q 79 75 88 86"
                stroke={OBSIDIAN}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M 112 86 Q 121 75 130 86"
                stroke={OBSIDIAN}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
            </G>
          ) : (
            <G>
              {/* Left Eye */}
              {isWink ? (
                <Path
                  d="M 72 80 L 85 85 L 72 90"
                  stroke={OBSIDIAN}
                  strokeWidth={4.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : (
                <G transform={`translate(${pose.pupilX}, ${pose.pupilY})`}>
                  <Ellipse cx={79} cy={84} rx={9} ry={10.5} fill={OBSIDIAN} />
                  <Circle cx={82.2} cy={80.2} r={3.1} fill="#FFFFFF" />
                  <Circle cx={75.8} cy={87.5} r={1.3} fill="#FFFFFF" opacity={0.65} />
                </G>
              )}

              {/* Right Eye */}
              <G transform={`translate(${pose.pupilX}, ${pose.pupilY})`}>
                <Ellipse cx={121} cy={84} rx={9} ry={10.5} fill={OBSIDIAN} />
                <Circle cx={124.2} cy={80.2} r={3.1} fill="#FFFFFF" />
                <Circle cx={117.8} cy={87.5} r={1.3} fill="#FFFFFF" opacity={0.65} />
              </G>

              {/* Smooth Animated Upper Eyelids (real mechanical blink!) */}
              {lidHeight > 0.5 ? (
                <G>
                  <Rect
                    x={66}
                    y={70}
                    width={26}
                    height={lidHeight}
                    rx={6}
                    fill={FACE_ICE}
                  />
                  <Rect
                    x={108}
                    y={70}
                    width={26}
                    height={lidHeight}
                    rx={6}
                    fill={FACE_ICE}
                  />
                  {pose.blink > 0.65 ? (
                    <G>
                      <Path
                        d="M 70 86 Q 79 90 88 86"
                        stroke={OBSIDIAN}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                      <Path
                        d="M 112 86 Q 121 90 130 86"
                        stroke={OBSIDIAN}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                    </G>
                  ) : null}
                </G>
              ) : null}

              {/* Expressive Curious Eyebrow */}
              {mood === 'curious' ? (
                <Path
                  d="M 112 69 Q 121 63 130 68"
                  stroke={OBSIDIAN}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  fill="none"
                />
              ) : null}
            </G>
          )}

          {/* ARTICULATED TWO-PART TALKING HOT-PINK BEAK */}
          <G>
            {/* Open mouth interior + tiny happy tongue when talking/singing */}
            {lowerJawDrop > 1.2 ? (
              <G>
                <Path
                  d={`M 91 96 Q 100 ${105 + lowerJawDrop * 1.15} 109 96 Z`}
                  fill="#6B0A38"
                />
                <Ellipse
                  cx={100}
                  cy={101 + lowerJawDrop * 0.45}
                  rx={4.5}
                  ry={2.8}
                  fill={PINK_SOFT}
                />
              </G>
            ) : null}

            {/* Articulated Lower Beak Jaw */}
            <Path
              d={`M 91 96 Q 100 ${104 + lowerJawDrop} 109 96 Q 100 ${99 + lowerJawDrop * 0.45} 91 96 Z`}
              fill={PINK_DEEP}
            />

            {/* Poised Upper Hot-Pink Beak */}
            <Path
              d="M 88 94 C 92 86, 108 86, 112 94 C 107 100, 93 100, 88 94 Z"
              fill={PINK_MAIN}
            />
            {/* Crisp beak shine dot */}
            <Ellipse cx={97} cy={91} rx={3.2} ry={1.4} fill="#FF9CD0" opacity={0.75} />
          </G>
        </G>
      </G>
    </Svg>
  );
}

export function SloCompanion({
  palette,
  mood = 'calm',
  size = 'hero',
  message,
  speechBubble,
  isSpeaking = false,
  onPress,
}: SloCompanionProps) {
  const [pose, setPose] = useState<RigPose>(DEFAULT_POSE);
  const [tapExcited, setTapExcited] = useState(false);

  // Live animation refs (zero React effect restarts on pointer move)
  const moodRef = useRef<SloMood>(mood);
  const speakingRef = useRef<boolean>(isSpeaking);
  const excitedUntilRef = useRef<number>(0);
  const tapStartRef = useRef<number>(0);
  const pointerTargetRef = useRef<{ x: number; y: number; lastMove: number }>({
    x: 0,
    y: 0,
    lastMove: 0,
  });
  const smoothPupilRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  // Real pointer/cursor gaze tracking on Web (throttled cleanly inside ref)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onPointerMove = (e: PointerEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.34;
      const dx = clamp((e.clientX - cx) / 140, -1, 1);
      const dy = clamp((e.clientY - cy) / 140, -1, 1);
      pointerTargetRef.current = {
        x: dx * 3.6,
        y: dy * 2.6,
        lastMove: performance.now(),
      };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Main 60fps skeletal rig loop (respects prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPose(DEFAULT_POSE);
      return;
    }

    let rafId = 0;
    let lastFrameMs = 0;
    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let nextBlinkMs = startMs + 2200;
    let blinkStartMs = 0;
    let autoGlanceTarget = { x: 0, y: 0 };
    let nextGlanceMs = startMs + 2600;
    let nextWaveMs = startMs + 1400; // Wave hello right after appearing!
    let waveStartMs = 0;

    const tick = (nowRaw: number) => {
      rafId = requestAnimationFrame(tick);
      // Smooth ~45fps cap to stay ultra-lightweight while looking silky fluid
      if (nowRaw - lastFrameMs < 22) return;
      lastFrameMs = nowRaw;

      const t = (nowRaw - startMs) / 1000;
      const activeMood = nowRaw < excitedUntilRef.current ? 'celebrate' : moodRef.current;
      const talking = speakingRef.current || nowRaw < excitedUntilRef.current;

      // 1. Organic Blink Scheduler
      let blink = 0;
      if (nowRaw >= nextBlinkMs && blinkStartMs === 0) {
        blinkStartMs = nowRaw;
      }
      if (blinkStartMs > 0) {
        const dt = nowRaw - blinkStartMs;
        if (dt < 85) {
          blink = dt / 85;
        } else if (dt < 175) {
          blink = 1 - (dt - 85) / 90;
        } else {
          blink = 0;
          blinkStartMs = 0;
          nextBlinkMs = nowRaw + 2800 + Math.random() * 2400;
        }
      }

      // 2. Autonomous Curious Glances OR Live Cursor Tracking
      if (nowRaw >= nextGlanceMs) {
        const r = Math.random();
        if (r < 0.35) autoGlanceTarget = { x: 0, y: 0 };
        else if (r < 0.6) autoGlanceTarget = { x: 3.1, y: -0.6 };
        else if (r < 0.85) autoGlanceTarget = { x: -3.1, y: -0.4 };
        else autoGlanceTarget = { x: 0.6, y: -2.0 };
        nextGlanceMs = nowRaw + 2200 + Math.random() * 2200;
      }

      const pointerFresh = nowRaw - pointerTargetRef.current.lastMove < 2600;
      const goalX = pointerFresh ? pointerTargetRef.current.x : autoGlanceTarget.x;
      const goalY = pointerFresh ? pointerTargetRef.current.y : autoGlanceTarget.y;
      smoothPupilRef.current.x = lerp(smoothPupilRef.current.x, goalX, 0.14);
      smoothPupilRef.current.y = lerp(smoothPupilRef.current.y, goalY, 0.14);

      // 3. Autonomous Friendly Wave Hello (every ~6.5s when calm/happy)
      if (nowRaw >= nextWaveMs && waveStartMs === 0 && activeMood !== 'celebrate') {
        waveStartMs = nowRaw;
      }
      let waveBoost = 0;
      if (waveStartMs > 0) {
        const dt = (nowRaw - waveStartMs) / 1000;
        if (dt < 1.35) {
          // Lift right wing high & wave 2.5 times smoothly
          const env = Math.sin((dt / 1.35) * Math.PI);
          waveBoost = env * (-48 + Math.sin(dt * 18) * 16);
        } else {
          waveStartMs = 0;
          nextWaveMs = nowRaw + 5800 + Math.random() * 2600;
        }
      }

      // 4. Tap Jump Physics + Ripple
      let hopY = 0;
      let jumpSquashX = 1;
      let jumpSquashY = 1;
      let rippleProgress = 0;
      let feetTuck = 0;

      if (tapStartRef.current > 0) {
        const dt = (nowRaw - tapStartRef.current) / 1000;
        if (dt < 0.52) {
          rippleProgress = dt / 0.52;
        }
        if (dt < 0.09) {
          // Anticipation crouch
          const p = dt / 0.09;
          hopY = p * 4;
          jumpSquashX = 1 + p * 0.09;
          jumpSquashY = 1 - p * 0.08;
        } else if (dt < 0.48) {
          // Parabolic joyful hop in air
          const p = (dt - 0.09) / 0.39;
          const arc = Math.sin(p * Math.PI);
          hopY = -arc * 24;
          jumpSquashX = 1 - arc * 0.06;
          jumpSquashY = 1 + arc * 0.07;
          feetTuck = -arc * 7;
        } else if (dt < 0.65) {
          // Soft landing cushion
          const p = (dt - 0.48) / 0.17;
          const cushion = Math.sin(p * Math.PI);
          hopY = cushion * 3;
          jumpSquashX = 1 + cushion * 0.06;
          jumpSquashY = 1 - cushion * 0.05;
        } else {
          tapStartRef.current = 0;
        }
      }

      // 5. Breathing, Head Tilt, Wings, Jaw, Crest, Tail, Feet
      const breath = Math.sin(t * 2.4);
      const breathScaleX = (1 + breath * 0.018) * jumpSquashX;
      const breathScaleY = (1 - breath * 0.015) * jumpSquashY;

      const headTiltBase =
        activeMood === 'curious'
          ? -9 + Math.sin(t * 1.8) * 2.5
          : activeMood === 'celebrate'
          ? Math.sin(t * 9.5) * 6.5
          : Math.sin(t * 1.35) * 3.2 + smoothPupilRef.current.x * 1.1;

      // Secondary lag on head bob & bouncy crest
      const headBobY = Math.sin(t * 2.4 - 0.5) * 1.8 + (hopY < -2 ? 2.2 : 0);
      const crestAngle =
        Math.sin(t * 3.1 - 0.8) * 5 +
        (activeMood === 'celebrate' ? Math.sin(t * 14) * 14 : 0) -
        hopY * 0.55;

      const tailAngle =
        activeMood === 'celebrate'
          ? Math.sin(t * 13) * 14
          : Math.sin(t * 2.1) * 4.5;

      // Independent Left & Right Wing kinematics
      let leftWingAngle = Math.sin(t * 2.4) * 4;
      let rightWingAngle = -Math.sin(t * 2.4) * 4 + waveBoost;

      if (activeMood === 'celebrate') {
        const flap = Math.sin(t * 15) * 28;
        leftWingAngle = 22 + flap;
        rightWingAngle = -22 - flap;
      } else if (activeMood === 'curious') {
        leftWingAngle = 16 + Math.sin(t * 2) * 3;
      } else if (talking) {
        leftWingAngle = 8 + Math.sin(t * 9) * 10;
        rightWingAngle = -14 + Math.cos(t * 8.5) * 12;
      }

      // Real Syllable-Rhythm Talking Beak
      let jawOpen = 0;
      if (talking) {
        const syllable =
          0.5 + 0.35 * Math.sin(t * 17.5) + 0.25 * Math.cos(t * 26.2);
        jawOpen = clamp(syllable, 0.12, 1);
      } else if (activeMood === 'happy') {
        jawOpen = 0.22 + Math.max(0, Math.sin(t * 3.2)) * 0.15;
      }

      // Alternating joyful foot tap when celebrating / speaking
      const leftFootY =
        feetTuck + (activeMood === 'celebrate' ? Math.min(0, Math.sin(t * 11) * 4.5) : 0);
      const rightFootY =
        feetTuck + (activeMood === 'celebrate' ? Math.min(0, -Math.sin(t * 11) * 4.5) : 0);

      setPose({
        hopY,
        breathScaleX,
        breathScaleY,
        headTilt: headTiltBase,
        headBobY,
        leftWingAngle,
        rightWingAngle,
        pupilX: smoothPupilRef.current.x,
        pupilY: smoothPupilRef.current.y,
        blink,
        jawOpen,
        crestAngle,
        tailAngle,
        leftFootY,
        rightFootY,
        rippleProgress,
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePress = () => {
    playTapPop();
    triggerHaptic('light');
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    tapStartRef.current = now;
    excitedUntilRef.current = now + 1150;
    setTapExcited(true);
    setTimeout(() => setTapExcited(false), 1150);
    onPress?.();
  };

  const activeMood: SloMood = tapExcited ? 'celebrate' : mood;
  const isCompact = size === 'compact';
  const isMedium = size === 'medium';

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Slo mascot (${activeMood})`}
          style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null}
        >
          <View
            style={[
              styles.compactAvatar,
              {
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <SloArticulatedRig pose={pose} mood={activeMood} sizePx={52} />
          </View>
        </Pressable>
        {message ? (
          <View
            style={[
              styles.compactBubble,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Text style={{ color: palette.ink, fontSize: 14, lineHeight: 20 }}>
              {message}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  const rigSize = isMedium ? 148 : 216;

  return (
    <View style={styles.heroOuter}>
      {speechBubble ? (
        <View
          style={[
            styles.speechBubble,
            {
              backgroundColor: palette.surface,
              borderColor: palette.borderSubtle,
            },
            Platform.OS === 'web'
              ? ({
                  boxShadow:
                    palette.mode === 'dark'
                      ? '0 10px 26px rgba(0, 0, 0, 0.36)'
                      : '0 10px 26px rgba(11, 18, 32, 0.07)',
                } as unknown as ViewStyle)
              : null,
          ]}
        >
          <Text
            style={{
              color: palette.ink,
              fontSize: 13.5,
              fontWeight: '700',
              textAlign: 'center',
            }}
          >
            {speechBubble}
          </Text>
          <View
            style={[
              styles.speechPointer,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
            ]}
          />
        </View>
      ) : null}

      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`Tap Slo mascot (${activeMood})`}
        style={({ pressed }) => [
          styles.centerWrap,
          { opacity: pressed ? 0.96 : 1 },
          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
        ]}
      >
        <SloArticulatedRig pose={pose} mood={activeMood} sizePx={rigSize} />

        {message ? (
          <Text
            style={{
              color: palette.inkMuted,
              fontSize: 13.5,
              fontWeight: '600',
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            {message}
          </Text>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  heroOuter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  speechBubble: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: -4,
    position: 'relative',
    zIndex: 2,
    maxWidth: 270,
  },
  speechPointer: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    width: 11,
    height: 11,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactAvatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
