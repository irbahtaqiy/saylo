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
const SKY_DEEP = '#0284C7';
const SKY_MID = '#0EA5E9';
const BELLY_ICE = '#F4FAFF';
const PINK_MAIN = '#FF2E93';
const PINK_SOFT = '#FF6DB5';
const PINK_DEEP = '#D81B78';
const OBSIDIAN = '#0B1220';

interface RigPose {
  hopY: number;
  breathScaleX: number;
  breathScaleY: number;
  headTilt: number;
  headBobY: number;
  leftArmAngle: number;
  rightArmAngle: number;
  leftGillAngle: number;
  rightGillAngle: number;
  pupilX: number;
  pupilY: number;
  blink: number;
  jawOpen: number;
  tailAngle: number;
  leftFootY: number;
  rightFootY: number;
  rippleProgress: number;
}

const DEFAULT_POSE: RigPose = {
  hopY: 0,
  breathScaleX: 1,
  breathScaleY: 1,
  headTilt: 0,
  headBobY: 0,
  leftArmAngle: 0,
  rightArmAngle: 0,
  leftGillAngle: 0,
  rightGillAngle: 0,
  pupilX: 0,
  pupilY: 0,
  blink: 0,
  jawOpen: 0,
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
 * Slo — 100% Original Lineless Minimalist Sky-Axolotl (0% bird / 0% Duolingo!).
 * Features 7 independent 60fps articulated skeletal joints:
 * swaying Hot-Pink gill plumes, wagging aquatic fin-tail, waving little paws,
 * autonomous glancing eyes + smooth eyelids, syllable-talking smile,
 * independent head tilt, and mobile touch-pet reaction.
 */
function SloAxolotlRig({
  pose,
  mood,
  sizePx,
}: {
  pose: RigPose;
  mood: SloMood;
  sizePx: number;
}) {
  const isHappySquint =
    (mood === 'celebrate' || mood === 'happy') && pose.jawOpen > 0.28;
  const isWink = mood === 'encourage' && pose.blink < 0.2;
  const shadowScale = clamp(1 - Math.abs(pose.hopY) / 48, 0.55, 1.05);
  const lidHeight = pose.blink * 24;
  const mouthDrop = pose.jawOpen * 13;

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 220 206"
      fill="none"
      accessibilityLabel={`Slo the Sky-Axolotl mascot (${mood})`}
    >
      {/* Dynamic floor shadow reacting to real jump height */}
      <Ellipse
        cx={110}
        cy={191}
        rx={48 * shadowScale}
        ry={7 * shadowScale}
        fill={OBSIDIAN}
        opacity={0.12 * shadowScale}
      />

      {/* Expanding Hot-Pink sound-ring ripple on tap */}
      {pose.rippleProgress > 0.01 && pose.rippleProgress < 0.99 ? (
        <Circle
          cx={110}
          cy={108}
          r={52 + pose.rippleProgress * 46}
          stroke={PINK_MAIN}
          strokeWidth={3 * (1 - pose.rippleProgress)}
          opacity={0.55 * (1 - pose.rippleProgress)}
        />
      ) : null}

      {/* Root Hop & Squash-Stretch Group */}
      <G
        transform={`translate(110, ${174 + pose.hopY}) scale(${pose.breathScaleX}, ${pose.breathScaleY}) translate(-110, -174)`}
      >
        {/* LAYER 1: Sweeping Articulated Aquatic Axolotl Tail (wag pivot 142, 152) */}
        <G transform={`rotate(${pose.tailAngle}, 142, 152)`}>
          {/* Soft translucent outer fin crest */}
          <Path
            d="M 136 154 C 166 154, 198 134, 202 104 C 204 94, 194 92, 187 100 C 175 114, 158 128, 138 134 Z"
            fill={SKY_LIGHT}
          />
          {/* Solid core tail spine */}
          <Path
            d="M 134 156 C 162 154, 186 138, 193 114 C 194 109, 188 108, 184 113 C 172 128, 154 139, 134 142 Z"
            fill={SKY_MID}
          />
          {/* Subtle Hot-Pink fin-tip spark */}
          <Circle cx={196} cy={104} r={4.2} fill={PINK_SOFT} />
        </G>

        {/* LAYER 2: Cute Stubby Articulated Feet */}
        <G transform={`translate(0, ${pose.leftFootY})`}>
          <Ellipse cx={88} cy={176} rx={13} ry={8.5} fill={SKY_DEEP} />
          <Ellipse cx={85} cy={174} rx={4} ry={2.5} fill={SKY_MAIN} opacity={0.65} />
        </G>
        <G transform={`translate(0, ${pose.rightFootY})`}>
          <Ellipse cx={132} cy={176} rx={13} ry={8.5} fill={SKY_DEEP} />
          <Ellipse cx={135} cy={174} rx={4} ry={2.5} fill={SKY_MAIN} opacity={0.65} />
        </G>

        {/* LAYER 3: Articulated Left Little Arm/Paw (shoulder pivot 70, 134) */}
        <G transform={`rotate(${pose.leftArmAngle}, 70, 134)`}>
          <Path
            d="M 74 128 C 56 132, 46 144, 52 154 C 58 162, 72 156, 78 144 Z"
            fill={SKY_MID}
          />
          <Circle cx={55} cy={150} r={3.5} fill={SKY_LIGHT} opacity={0.7} />
        </G>

        {/* LAYER 4: Articulated Right Little Arm/Paw — Waves Hello! (shoulder pivot 150, 134) */}
        <G transform={`rotate(${pose.rightArmAngle}, 150, 134)`}>
          <Path
            d="M 146 128 C 164 132, 174 144, 168 154 C 162 162, 148 156, 142 144 Z"
            fill={SKY_MID}
          />
          <Circle cx={165} cy={150} r={3.5} fill={SKY_LIGHT} opacity={0.7} />
        </G>

        {/* LAYER 5: Chubby Plump Sky-Blue Axolotl Torso + Cozy Ice-White Belly */}
        <Path
          d="M 110 102 C 142 102, 156 124, 154 150 C 152 168, 134 176, 110 176 C 86 176, 68 168, 66 150 C 64 124, 78 102, 110 102 Z"
          fill={SKY_MAIN}
        />
        <Ellipse cx={110} cy={148} rx={30} ry={22} fill={BELLY_ICE} />

        {/* LAYER 6: Independently Articulated Wide Axolotl Head + Swaying Hot-Pink Gills */}
        <G
          transform={`translate(0, ${pose.headBobY}) rotate(${pose.headTilt}, 110, 114)`}
        >
          {/* LEFT 3-FROND HOT-PINK GILL PLUME (pivot 58, 86) */}
          <G transform={`rotate(${pose.leftGillAngle}, 58, 86)`}>
            {/* Top gill frond */}
            <Path
              d="M 62 72 C 42 54, 24 44, 20 52 C 16 60, 32 72, 56 80 Z"
              fill={PINK_MAIN}
            />
            <Path
              d="M 46 61 C 36 55, 29 52, 26 55"
              stroke={PINK_SOFT}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Middle gill frond */}
            <Path
              d="M 58 84 C 34 78, 14 78, 12 87 C 11 96, 32 98, 57 93 Z"
              fill={PINK_MAIN}
            />
            <Path
              d="M 42 86 C 30 85, 22 86, 19 88"
              stroke={PINK_SOFT}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Bottom gill frond */}
            <Path
              d="M 62 97 C 42 103, 24 114, 27 121 C 31 128, 48 119, 64 106 Z"
              fill={PINK_DEEP}
            />
          </G>

          {/* RIGHT 3-FROND HOT-PINK GILL PLUME (pivot 162, 86) */}
          <G transform={`rotate(${pose.rightGillAngle}, 162, 86)`}>
            {/* Top gill frond */}
            <Path
              d="M 158 72 C 178 54, 196 44, 200 52 C 204 60, 188 72, 164 80 Z"
              fill={PINK_MAIN}
            />
            <Path
              d="M 174 61 C 184 55, 191 52, 194 55"
              stroke={PINK_SOFT}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Middle gill frond */}
            <Path
              d="M 162 84 C 186 78, 206 78, 208 87 C 209 96, 188 98, 163 93 Z"
              fill={PINK_MAIN}
            />
            <Path
              d="M 178 86 C 190 85, 198 86, 201 88"
              stroke={PINK_SOFT}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Bottom gill frond */}
            <Path
              d="M 158 97 C 178 103, 196 114, 193 121 C 189 128, 172 119, 156 106 Z"
              fill={PINK_DEEP}
            />
          </G>

          {/* Wide Adorable Axolotl Head Oval (distinctly wide — 0% owl silhouette!) */}
          <Ellipse cx={110} cy={84} rx={58} ry={43} fill={SKY_MAIN} />
          {/* Luminous Crown Highlight Arc */}
          <Path
            d="M 80 51 C 96 43, 124 43, 140 51"
            stroke={SKY_LIGHT}
            strokeWidth={6}
            strokeLinecap="round"
          />
          {/* Soft lower cheek highlight */}
          <Ellipse cx={110} cy={98} rx={44} ry={22} fill={BELLY_ICE} opacity={0.42} />

          {/* Warm Rosy Hot-Pink Cheeks */}
          <Ellipse cx={70} cy={98} rx={9.5} ry={5} fill={PINK_SOFT} opacity={0.55} />
          <Ellipse cx={150} cy={98} rx={9.5} ry={5} fill={PINK_SOFT} opacity={0.55} />

          {/* WIDE-SET EXPRESSIVE AXOLOTL EYES + SMOOTH EYELIDS */}
          {isHappySquint ? (
            <G>
              <Path
                d="M 74 86 Q 83 75 92 86"
                stroke={OBSIDIAN}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M 128 86 Q 137 75 146 86"
                stroke={OBSIDIAN}
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
              />
            </G>
          ) : (
            <G>
              {isWink ? (
                <Path
                  d="M 76 79 L 89 84 L 76 89"
                  stroke={OBSIDIAN}
                  strokeWidth={4.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : (
                <G transform={`translate(${pose.pupilX}, ${pose.pupilY})`}>
                  <Ellipse cx={83} cy={83} rx={8.8} ry={9.8} fill={OBSIDIAN} />
                  <Circle cx={86.2} cy={79.5} r={3} fill="#FFFFFF" />
                  <Circle cx={80} cy={86.4} r={1.3} fill="#FFFFFF" opacity={0.65} />
                </G>
              )}

              <G transform={`translate(${pose.pupilX}, ${pose.pupilY})`}>
                <Ellipse cx={137} cy={83} rx={8.8} ry={9.8} fill={OBSIDIAN} />
                <Circle cx={140.2} cy={79.5} r={3} fill="#FFFFFF" />
                <Circle cx={134} cy={86.4} r={1.3} fill="#FFFFFF" opacity={0.65} />
              </G>

              {/* Smooth Animated Upper Eyelids (matches head Sky-Blue!) */}
              {lidHeight > 0.5 ? (
                <G>
                  <Rect
                    x={70}
                    y={69}
                    width={26}
                    height={lidHeight}
                    rx={6}
                    fill={SKY_MAIN}
                  />
                  <Rect
                    x={124}
                    y={69}
                    width={26}
                    height={lidHeight}
                    rx={6}
                    fill={SKY_MAIN}
                  />
                  {pose.blink > 0.65 ? (
                    <G>
                      <Path
                        d="M 74 85 Q 83 89 92 85"
                        stroke={OBSIDIAN}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                      <Path
                        d="M 128 85 Q 137 89 146 85"
                        stroke={OBSIDIAN}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                    </G>
                  ) : null}
                </G>
              ) : null}

              {mood === 'curious' ? (
                <Path
                  d="M 128 67 Q 137 61 146 66"
                  stroke={OBSIDIAN}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  fill="none"
                />
              ) : null}
            </G>
          )}

          {/* CLASSIC WIDE ADORABLE AXOLOTL TALKING SMILE (Zero beak!) */}
          {mouthDrop > 1.4 ? (
            <G>
              <Path
                d={`M 95 96 Q 110 ${106 + mouthDrop * 1.1} 125 96 Q 110 99 95 96 Z`}
                fill="#700B3D"
              />
              <Ellipse
                cx={110}
                cy={101 + mouthDrop * 0.42}
                rx={7.2}
                ry={3.4}
                fill={PINK_SOFT}
              />
              <Path
                d="M 94 96 Q 110 100 126 96"
                stroke={OBSIDIAN}
                strokeWidth={3.6}
                strokeLinecap="round"
                fill="none"
              />
            </G>
          ) : mood === 'curious' ? (
            <Ellipse
              cx={110}
              cy={100}
              rx={5}
              ry={4.5}
              fill={PINK_MAIN}
              fillOpacity={0.35}
              stroke={OBSIDIAN}
              strokeWidth={3.4}
            />
          ) : (
            <Path
              d="M 95 97 Q 110 107 125 97"
              stroke={OBSIDIAN}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
          )}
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
  const [isBeingPetted, setIsBeingPetted] = useState(false);

  // 100% mobile-native autonomous & touch-driven refs (zero desktop cursor tracking!)
  const moodRef = useRef<SloMood>(mood);
  const speakingRef = useRef<boolean>(isSpeaking);
  const pettedRef = useRef<boolean>(false);
  const excitedUntilRef = useRef<number>(0);
  const tapStartRef = useRef<number>(0);
  const smoothPupilRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    pettedRef.current = isBeingPetted;
  }, [isBeingPetted]);

  // 60fps mobile-native skeletal rig loop (respects prefers-reduced-motion)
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
    let nextWaveMs = startMs + 1300;
    let waveStartMs = 0;

    const tick = (nowRaw: number) => {
      rafId = requestAnimationFrame(tick);
      if (nowRaw - lastFrameMs < 22) return;
      lastFrameMs = nowRaw;

      const t = (nowRaw - startMs) / 1000;
      const petted = pettedRef.current;
      const activeMood =
        petted || nowRaw < excitedUntilRef.current ? 'celebrate' : moodRef.current;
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

      // 2. Autonomous Mobile-Native Curious Glances
      if (nowRaw >= nextGlanceMs) {
        const r = Math.random();
        if (r < 0.44) autoGlanceTarget = { x: 0, y: 0 };
        else if (r < 0.66) autoGlanceTarget = { x: 2.8, y: -0.5 };
        else if (r < 0.88) autoGlanceTarget = { x: -2.8, y: -0.4 };
        else autoGlanceTarget = { x: 0.4, y: -1.8 };
        nextGlanceMs = nowRaw + 2400 + Math.random() * 2300;
      }

      const goalX = talking || petted ? 0 : autoGlanceTarget.x;
      const goalY = talking || petted ? 0 : autoGlanceTarget.y;
      smoothPupilRef.current.x = lerp(smoothPupilRef.current.x, goalX, 0.12);
      smoothPupilRef.current.y = lerp(smoothPupilRef.current.y, goalY, 0.12);

      // 3. Autonomous Friendly Paw Wave Hello
      if (nowRaw >= nextWaveMs && waveStartMs === 0 && activeMood !== 'celebrate') {
        waveStartMs = nowRaw;
      }
      let waveBoost = 0;
      if (waveStartMs > 0) {
        const dt = (nowRaw - waveStartMs) / 1000;
        if (dt < 1.35) {
          const env = Math.sin((dt / 1.35) * Math.PI);
          waveBoost = env * (-58 + Math.sin(dt * 18) * 16);
        } else {
          waveStartMs = 0;
          nextWaveMs = nowRaw + 5600 + Math.random() * 2500;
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
          const p = dt / 0.09;
          hopY = p * 4;
          jumpSquashX = 1 + p * 0.09;
          jumpSquashY = 1 - p * 0.08;
        } else if (dt < 0.48) {
          const p = (dt - 0.09) / 0.39;
          const arc = Math.sin(p * Math.PI);
          hopY = -arc * 24;
          jumpSquashX = 1 - arc * 0.06;
          jumpSquashY = 1 + arc * 0.07;
          feetTuck = -arc * 7;
        } else if (dt < 0.65) {
          const p = (dt - 0.48) / 0.17;
          const cushion = Math.sin(p * Math.PI);
          hopY = cushion * 3;
          jumpSquashX = 1 + cushion * 0.06;
          jumpSquashY = 1 - cushion * 0.05;
        } else {
          tapStartRef.current = 0;
        }
      }

      // 5. Breathing, Head Tilt, Swaying Gills, Tail Wag, Paws & Talking Mouth
      const breath = Math.sin(t * 2.4);
      const petSquishX = petted ? 1.08 + Math.sin(t * 10) * 0.02 : 1;
      const petSquishY = petted ? 0.92 - Math.sin(t * 10) * 0.02 : 1;
      const breathScaleX = (1 + breath * 0.02) * jumpSquashX * petSquishX;
      const breathScaleY = (1 - breath * 0.016) * jumpSquashY * petSquishY;

      const headTilt =
        activeMood === 'curious'
          ? -9 + Math.sin(t * 1.8) * 2.4
          : activeMood === 'celebrate'
          ? Math.sin(t * 9.2) * 6
          : Math.sin(t * 1.4) * 3.4 + smoothPupilRef.current.x * 1.1;

      const headBobY = Math.sin(t * 2.4 - 0.45) * 1.8 + (hopY < -2 ? 2.2 : 0);

      // Independent Hot-Pink Gill Plume flutter + secondary hop lag!
      const gillFlutter =
        activeMood === 'celebrate'
          ? Math.sin(t * 14) * 13
          : talking
          ? Math.sin(t * 10) * 8
          : Math.sin(t * 2.6 - 0.6) * 5.5;
      const leftGillAngle = gillFlutter - hopY * 0.45;
      const rightGillAngle = -gillFlutter + hopY * 0.45;

      // Happy Aquatic Tail Wag
      const tailAngle =
        activeMood === 'celebrate'
          ? Math.sin(t * 12) * 14
          : talking
          ? Math.sin(t * 7) * 9
          : Math.sin(t * 2.2) * 6;

      // Independent Paws
      let leftArmAngle = Math.sin(t * 2.4) * 5;
      let rightArmAngle = -Math.sin(t * 2.4) * 5 + waveBoost;

      if (activeMood === 'celebrate') {
        const cheer = Math.sin(t * 14) * 24;
        leftArmAngle = 42 + cheer;
        rightArmAngle = -42 - cheer;
      } else if (activeMood === 'curious') {
        leftArmAngle = 24 + Math.sin(t * 2) * 4;
      } else if (talking) {
        leftArmAngle = 14 + Math.sin(t * 8.5) * 12;
        rightArmAngle = -20 + Math.cos(t * 8) * 14;
      }

      // Real Syllable-Rhythm Talking Smile
      let jawOpen = 0;
      if (talking) {
        const syllable =
          0.5 + 0.35 * Math.sin(t * 17.5) + 0.25 * Math.cos(t * 26.2);
        jawOpen = clamp(syllable, 0.14, 1);
      } else if (petted) {
        jawOpen = 0.48 + Math.sin(t * 7) * 0.14;
      } else if (activeMood === 'happy') {
        jawOpen = 0.28 + Math.max(0, Math.sin(t * 3.2)) * 0.16;
      }

      const leftFootY =
        feetTuck + (activeMood === 'celebrate' ? Math.min(0, Math.sin(t * 11) * 4.5) : 0);
      const rightFootY =
        feetTuck + (activeMood === 'celebrate' ? Math.min(0, -Math.sin(t * 11) * 4.5) : 0);

      setPose({
        hopY,
        breathScaleX,
        breathScaleY,
        headTilt,
        headBobY,
        leftArmAngle,
        rightArmAngle,
        leftGillAngle,
        rightGillAngle,
        pupilX: smoothPupilRef.current.x,
        pupilY: smoothPupilRef.current.y,
        blink,
        jawOpen,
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

  const activeMood: SloMood = tapExcited || isBeingPetted ? 'celebrate' : mood;
  const isCompact = size === 'compact';
  const isMedium = size === 'medium';

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Slo the Sky-Axolotl mascot (${activeMood})`}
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
            <SloAxolotlRig pose={pose} mood={activeMood} sizePx={54} />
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

  const rigSize = isMedium ? 156 : 226;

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
        onLongPress={() => {
          triggerHaptic('medium');
          setIsBeingPetted(true);
        }}
        onPressOut={() => {
          if (isBeingPetted) setIsBeingPetted(false);
        }}
        delayLongPress={220}
        accessibilityRole="button"
        accessibilityLabel={`Tap or hold Slo the Sky-Axolotl (${activeMood})`}
        style={({ pressed }) => [
          styles.centerWrap,
          { opacity: pressed ? 0.96 : 1 },
          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
        ]}
      >
        <SloAxolotlRig pose={pose} mood={activeMood} sizePx={rigSize} />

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
    marginBottom: -6,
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
