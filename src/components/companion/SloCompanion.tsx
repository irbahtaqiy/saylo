import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { computeSloWordOrbit } from '../../engine/isometric';
import { getSloEvolutionStage } from '../../engine/personalizer';
import type { SayloPalette } from '../../theme/tokens';
import type { SrsCard } from '../../types/saylo';

export type SloMood = 'calm' | 'happy' | 'curious' | 'encourage';

interface SloCompanionProps {
  cards: SrsCard[];
  palette: SayloPalette;
  mood?: SloMood;
  size?: 'hero' | 'medium' | 'compact';
  showOrbit?: boolean;
  message?: string;
  onPress?: () => void;
}

const STAGE_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Drift',
  2: 'Breeze',
  3: 'Voyager',
  4: 'Sky Master',
};

export function SloCompanion({
  cards,
  palette,
  mood = 'calm',
  size = 'hero',
  showOrbit = true,
  message,
  onPress,
}: SloCompanionProps) {
  const nowMs = Date.now();
  const practicedCount = useMemo(
    () => cards.filter((c) => c.reps > 0).length,
    [cards]
  );
  const evolution = useMemo(
    () => getSloEvolutionStage(practicedCount),
    [practicedCount]
  );
  const stageName = STAGE_TITLES[evolution.stage];

  const isCompact = size === 'compact';
  const isMedium = size === 'medium';

  const vbW = isCompact ? 110 : isMedium ? 220 : 340;
  const vbH = isCompact ? 104 : isMedium ? 168 : 210;
  const cx = vbW / 2;
  const cy = isCompact ? 56 : isMedium ? 92 : 114;
  const charScale = isCompact ? 0.72 : isMedium ? 0.95 : 1.08;

  const orbitWords = useMemo(
    () =>
      !showOrbit || isCompact
        ? []
        : computeSloWordOrbit(cards, nowMs, cx, cy, isMedium ? 62 : 76, 17, isMedium ? 6 : 8),
    [cards, nowMs, cx, cy, isCompact, isMedium, showOrbit]
  );

  // Subtle floating vocabulary clouds when the learner is just starting out.
  const ambientPreviewWords = useMemo(() => {
    if (!showOrbit || isCompact || orbitWords.length > 0) return [];
    const seeds = [
      { term: 'hello', dx: -108, dy: -36 },
      { term: 'coffee', dx: 106, dy: -28 },
      { term: 'travel', dx: -98, dy: 42 },
      { term: 'please', dx: 102, dy: 40 },
    ];
    return isMedium ? seeds.slice(0, 2) : seeds;
  }, [showOrbit, isCompact, isMedium, orbitWords.length]);

  const svgElement = (
    <Svg
      width="100%"
      height={isCompact ? 86 : isMedium ? 156 : 196}
      viewBox={`0 0 ${vbW} ${vbH}`}
      accessibilityLabel={`Slo mascot at ${stageName} stage with ${practicedCount} words`}
    >
      <Defs>
        {/* Sculpted soft-3D Hot Pink character gradient */}
        <RadialGradient id="sloPinkBody" cx="38%" cy="28%" r="72%">
          <Stop offset="0%" stopColor="#FF8AD0" />
          <Stop offset="48%" stopColor="#FF3B9A" />
          <Stop offset="100%" stopColor="#D6136E" />
        </RadialGradient>

        <LinearGradient id="sloEarPink" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF79C4" />
          <Stop offset="100%" stopColor="#E11B79" />
        </LinearGradient>

        <LinearGradient id="sloBoatShade" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#CBEAFF" />
        </LinearGradient>

        <RadialGradient id="sloAura" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FF3B9A" stopOpacity={0.22} />
          <Stop offset="65%" stopColor="#5CC8FF" stopOpacity={0.08} />
          <Stop offset="100%" stopColor="#5CC8FF" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* Soft ambient halo behind Slo */}
      {!isCompact ? (
        <Circle cx={cx} cy={cy - 2} r={isMedium ? 68 : 82} fill="url(#sloAura)" />
      ) : null}

      {/* Minimalist floating sky clouds positioned well clear of orbiting word pills */}
      {size === 'hero' ? (
        <G opacity={palette.mode === 'dark' ? 0.14 : 0.85}>
          <Path
            d="M14 40 C14 33 21 29 28 30 C32 23 44 23 49 30 C55 30 60 34 60 40 Z"
            fill="#FFFFFF"
          />
          <Path
            d="M276 48 C276 42 282 38 289 39 C293 33 304 33 308 39 C314 39 319 43 319 48 Z"
            fill="#FFFFFF"
          />
        </G>
      ) : null}

      {/* Real mastered word pills floating cleanly in white */}
      {orbitWords.map((node) => {
        const w = Math.min(92, Math.max(50, node.term.length * 6.2 + 18));
        return (
          <G key={node.cardId} opacity={node.opacity}>
            <Rect
              x={node.x - w / 2}
              y={node.y - 12}
              width={w}
              height={24}
              rx={12}
              fill={palette.surface}
              stroke={node.fading ? '#FF5CA8' : palette.borderSubtle}
              strokeWidth={node.fading ? 1.4 : 1}
            />
            <SvgText
              x={node.x}
              y={node.y + 4}
              fontSize={10.5}
              fontWeight="600"
              fill={node.fading ? palette.accent : palette.ink}
              textAnchor="middle"
            >
              {node.term.length > 12 ? `${node.term.slice(0, 11)}..` : node.term}
            </SvgText>
          </G>
        );
      })}

      {/* Whisper-quiet starter word clouds before lesson 1 */}
      {ambientPreviewWords.map((item) => {
        const x = cx + item.dx;
        const y = cy + item.dy;
        return (
          <G key={item.term} opacity={palette.mode === 'dark' ? 0.45 : 0.88}>
            <Rect
              x={x - 29}
              y={y - 11}
              width={58}
              height={22}
              rx={11}
              fill={palette.surface}
            />
            <SvgText
              x={x}
              y={y + 3.5}
              fontSize={10.5}
              fontWeight="600"
              fill={palette.inkMuted}
              textAnchor="middle"
            >
              {item.term}
            </SvgText>
          </G>
        );
      })}

      {/* Sculpted Hot Pink Slo character */}
      <G transform={`translate(${cx}, ${cy}) scale(${charScale})`}>
        {/* Soft floating shadow */}
        <Ellipse
          cx={0}
          cy={46}
          rx={28}
          ry={6}
          fill={palette.mode === 'dark' ? '#000000' : '#7BC4F0'}
          opacity={palette.mode === 'dark' ? 0.42 : 0.35}
        />

        {/* Stage 4: Delicate sky-blue navigator halo */}
        {evolution.stage >= 4 ? (
          <Ellipse
            cx={0}
            cy={4}
            rx={52}
            ry={16}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={1.6}
            strokeDasharray="6 4"
            opacity={0.8}
          />
        ) : null}

        {/* Stage 2+: Flowing airy sky-blue breeze scarf behind character */}
        {evolution.stage >= 2 ? (
          <Path
            d="M20 14 C36 12 46 2 54 6 C50 15 41 24 24 24 Z"
            fill="#5CC8FF"
            opacity={0.92}
          />
        ) : null}

        {/* Playful asymmetric floating wing-ears (unique silhouette, not a bird or blob) */}
        <Path
          d="M-26 -8 C-43 -18 -47 -4 -36 8 C-31 12 -25 9 -24 2 Z"
          fill="url(#sloEarPink)"
        />
        <Path
          d="M26 -8 C43 -18 47 -4 36 8 C31 12 25 9 24 2 Z"
          fill="url(#sloEarPink)"
        />

        {/* Sculpted rounded cloud-mochi core body */}
        <Path
          d="M0 -34 C23 -34 36 -18 35 6 C34 27 21 37 0 37 C-21 37 -34 27 -35 6 C-36 -18 -23 -34 0 -34 Z"
          fill="url(#sloPinkBody)"
        />

        {/* Soft bottom belly sheen for sculptural vinyl-toy depth */}
        <Ellipse cx={0} cy={22} rx={19} ry={10} fill="#FF79C4" opacity={0.32} />

        {/* Glossy white forehead specular highlight */}
        <Path
          d="M-19 -20 C-12 -28 2 -29 10 -25"
          stroke="#FFFFFF"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.5}
          fill="none"
        />
        <Circle cx={-21} cy={-13} r={2.2} fill="#FFFFFF" opacity={0.55} />

        {/* Pure White Origami Paper-Boat Sail Hat perched playfully at a tilt */}
        <G transform="translate(3, -34) rotate(-8)">
          <Polygon points="0,-16 -12,2 0,2" fill="#FFFFFF" />
          <Polygon points="0,-16 12,2 0,2" fill="url(#sloBoatShade)" />
          <Polygon points="-20,1 20,1 14,10 -14,10" fill="#FFFFFF" />
          <Polygon points="-14,10 14,10 20,1 6,6 -6,6" fill="#BCE6FF" opacity={0.8} />
          <Circle cx={0} cy={-16} r={2.2} fill="#5CC8FF" />
        </G>

        {/* Soft warm pink cheek blushes */}
        <Ellipse cx={-18} cy={10} rx={5.5} ry={3.2} fill="#FF9ED6" opacity={0.7} />
        <Ellipse cx={18} cy={10} rx={5.5} ry={3.2} fill="#FF9ED6" opacity={0.7} />

        {/* Expressive glossy eyes + joyful character face */}
        {mood === 'happy' ? (
          <G>
            <Path
              d="M-15 0 Q-10 -7 -5 0"
              stroke="#19081A"
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M5 0 Q10 -7 15 0"
              stroke="#19081A"
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M-6 8 Q0 15 6 8 Z"
              fill="#FFFFFF"
            />
          </G>
        ) : mood === 'curious' ? (
          <G>
            <Rect x={-14} y={-8} width={8.5} height={13} rx={4.25} fill="#19081A" />
            <Circle cx={-11.2} cy={-4.5} r={2} fill="#FFFFFF" />
            <Circle cx={10} cy={-2} r={6.2} fill="#19081A" />
            <Circle cx={8} cy={-4.5} r={2.3} fill="#FFFFFF" />
            <Circle cx={12} cy={0.5} r={1} fill="#FFFFFF" />
            <Circle cx={0} cy={10.5} r={2.8} fill="#19081A" />
          </G>
        ) : mood === 'encourage' ? (
          <G>
            <Path
              d="M-15 -1 Q-10 -6 -5 -1"
              stroke="#19081A"
              strokeWidth={3}
              strokeLinecap="round"
              fill="none"
            />
            <Rect x={6} y={-8} width={8.5} height={13.5} rx={4.25} fill="#19081A" />
            <Circle cx={8.8} cy={-4.5} r={2.1} fill="#FFFFFF" />
            <Circle cx={11.5} cy={1} r={1} fill="#FFFFFF" />
            <Path
              d="M-5 8 Q0 13.5 5 8"
              stroke="#19081A"
              strokeWidth={2.6}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        ) : (
          <G>
            <Rect x={-14.5} y={-8} width={8.5} height={13.5} rx={4.25} fill="#19081A" />
            <Circle cx={-11.8} cy={-4.5} r={2.1} fill="#FFFFFF" />
            <Circle cx={-9} cy={1.2} r={1} fill="#FFFFFF" />

            <Rect x={6} y={-8} width={8.5} height={13.5} rx={4.25} fill="#19081A" />
            <Circle cx={8.7} cy={-4.5} r={2.1} fill="#FFFFFF" />
            <Circle cx={11.5} cy={1.2} r={1} fill="#FFFFFF" />

            <Path
              d="M-4.5 9 Q0 13 4.5 9"
              stroke="#19081A"
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        )}

        {/* Tiny floating sky-blue sparkle accent on right side for Stage 3+ */}
        {evolution.stage >= 3 ? (
          <Polygon
            points="38,-24 40,-19 45,-17 40,-15 38,-10 36,-15 31,-17 36,-19"
            fill="#5CC8FF"
          />
        ) : null}
      </G>
    </Svg>
  );

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <View style={{ width: 84 }}>{svgElement}</View>
        {message ? (
          <View
            style={[
              styles.compactBubble,
              {
                backgroundColor: palette.surface,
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

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Slo mascot at ${stageName} stage`}
      style={({ pressed }) => [
        styles.heroWrap,
        { opacity: pressed && onPress ? 0.92 : 1 },
        Platform.OS === 'web' && onPress ? ({ cursor: 'pointer' } as ViewStyle) : null,
      ]}
    >
      {svgElement}
      {message ? (
        <Text
          style={{
            color: palette.inkMuted,
            fontSize: 13.5,
            textAlign: 'center',
            paddingHorizontal: 16,
            marginTop: -4,
          }}
        >
          {message}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    width: '100%',
    alignItems: 'center',
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
