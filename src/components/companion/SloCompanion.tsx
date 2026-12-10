import React, { useId, useMemo } from 'react';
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
  // Scope SVG gradient IDs per instance so multiple Slo renders never collide in Web DOM.
  const rawUid = useId().replace(/:/g, '');
  const bodyGradId = `sloBody_${rawUid}`;
  const earGradId = `sloEar_${rawUid}`;
  const boatGradId = `sloBoat_${rawUid}`;
  const auraGradId = `sloAura_${rawUid}`;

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

  const vbW = isCompact ? 114 : isMedium ? 230 : 350;
  const vbH = isCompact ? 110 : isMedium ? 186 : 234;
  const cx = vbW / 2;
  const cy = isCompact ? 58 : isMedium ? 102 : 126;
  const charScale = isCompact ? 0.82 : isMedium ? 1.12 : 1.34;

  const orbitWords = useMemo(
    () =>
      !showOrbit || isCompact
        ? []
        : computeSloWordOrbit(
            cards,
            nowMs,
            cx,
            cy,
            isMedium ? 72 : 90,
            16,
            isMedium ? 5 : 7
          ),
    [cards, nowMs, cx, cy, isCompact, isMedium, showOrbit]
  );

  const ambientPreviewWords = useMemo(() => {
    if (!showOrbit || isCompact || orbitWords.length > 0) return [];
    const seeds = [
      { term: 'hello', dx: -120, dy: -46 },
      { term: 'went', dx: 118, dy: -38 },
      { term: 'could I', dx: -116, dy: 44 },
      { term: 'is hot', dx: 118, dy: 44 },
    ];
    return isMedium ? seeds.slice(0, 2) : seeds;
  }, [showOrbit, isCompact, isMedium, orbitWords.length]);

  const svgElement = (
    <Svg
      width="100%"
      height={isCompact ? 86 : isMedium ? 168 : 220}
      viewBox={`0 0 ${vbW} ${vbH}`}
      accessibilityLabel={`Slo mascot at ${stageName} stage with ${practicedCount} practiced words`}
    >
      <Defs>
        {/* Signature #D63694 Hot Pink vinyl-sculpted gradient */}
        <RadialGradient id={bodyGradId} cx="36%" cy="26%" r="74%">
          <Stop offset="0%" stopColor="#FF8AD0" />
          <Stop offset="45%" stopColor="#E942A3" />
          <Stop offset="82%" stopColor="#D63694" />
          <Stop offset="100%" stopColor="#9D1968" />
        </RadialGradient>

        <LinearGradient id={earGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF79C4" />
          <Stop offset="100%" stopColor="#B8227B" />
        </LinearGradient>

        <LinearGradient id={boatGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#B9E6FF" />
        </LinearGradient>

        <RadialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#D63694" stopOpacity={0.28} />
          <Stop offset="55%" stopColor="#38BDF8" stopOpacity={0.14} />
          <Stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* Luminous pink-to-sky halo spotlighting Slo */}
      {!isCompact ? (
        <Circle cx={cx} cy={cy - 4} r={isMedium ? 76 : 96} fill={`url(#${auraGradId})`} />
      ) : null}

      {/* Floating mastered word pills */}
      {orbitWords.map((node) => {
        const w = Math.min(92, Math.max(52, node.term.length * 6.2 + 18));
        return (
          <G key={node.cardId} opacity={node.opacity}>
            <Rect
              x={node.x - w / 2}
              y={node.y - 12}
              width={w}
              height={24}
              rx={12}
              fill={palette.surface}
              stroke={node.fading ? '#D63694' : palette.borderSubtle}
              strokeWidth={node.fading ? 1.5 : 1}
            />
            <SvgText
              x={node.x}
              y={node.y + 4}
              fontSize={10.5}
              fontWeight="700"
              fill={node.fading ? palette.accent : palette.ink}
              textAnchor="middle"
            >
              {node.term.length > 12 ? `${node.term.slice(0, 11)}..` : node.term}
            </SvgText>
          </G>
        );
      })}

      {/* Starter vocabulary pills before first completion */}
      {ambientPreviewWords.map((item) => {
        const x = cx + item.dx;
        const y = cy + item.dy;
        return (
          <G key={item.term} opacity={palette.mode === 'dark' ? 0.55 : 0.92}>
            <Rect
              x={x - 32}
              y={y - 11}
              width={64}
              height={22}
              rx={11}
              fill={palette.surface}
              stroke={palette.borderSubtle}
              strokeWidth={1}
            />
            <SvgText
              x={x}
              y={y + 3.5}
              fontSize={10.5}
              fontWeight="700"
              fill={palette.inkMuted}
              textAnchor="middle"
            >
              {item.term}
            </SvgText>
          </G>
        );
      })}

      {/* Hero Sculpted Hot Pink Slo */}
      <G transform={`translate(${cx}, ${cy}) scale(${charScale})`}>
        {/* Soft sky-pink floating ground shadow */}
        <Ellipse
          cx={0}
          cy={45}
          rx={30}
          ry={6.5}
          fill={palette.mode === 'dark' ? '#000000' : '#D63694'}
          opacity={palette.mode === 'dark' ? 0.45 : 0.18}
        />

        {/* Stage 4: Sky-blue compass halo */}
        {evolution.stage >= 4 ? (
          <Ellipse
            cx={0}
            cy={4}
            rx={54}
            ry={16}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={1.7}
            strokeDasharray="6 4"
            opacity={0.85}
          />
        ) : null}

        {/* Stage 2+: Flowing sky-blue scarf ribbon */}
        {evolution.stage >= 2 ? (
          <Path
            d="M20 14 C36 11 47 2 55 7 C50 17 40 25 24 25 Z"
            fill="#5CC8FF"
            opacity={0.95}
          />
        ) : null}

        {/* Distinctive expressive Hot Pink wing-ears */}
        <Path
          d="M-26 -8 C-44 -20 -49 -4 -37 9 C-31 13 -25 9 -24 2 Z"
          fill={`url(#${earGradId})`}
        />
        <Path
          d="M26 -8 C44 -20 49 -4 37 9 C31 13 25 9 24 2 Z"
          fill={`url(#${earGradId})`}
        />

        {/* Sculpted rounded Hot Pink body (#D63694 signature) */}
        <Path
          d="M0 -34 C24 -34 37 -18 36 6 C35 28 21 38 0 38 C-21 38 -35 28 -36 6 C-37 -18 -24 -34 0 -34 Z"
          fill={`url(#${bodyGradId})`}
        />

        {/* Subtle warm vinyl bounce sheen at belly */}
        <Ellipse cx={0} cy={22} rx={20} ry={10} fill="#FF9ED6" opacity={0.28} />

        {/* Glossy white forehead specular highlight */}
        <Path
          d="M-20 -20 C-12 -28 2 -29 10 -25"
          stroke="#FFFFFF"
          strokeWidth={4.2}
          strokeLinecap="round"
          opacity={0.58}
          fill="none"
        />
        <Circle cx={-22} cy={-12} r={2.4} fill="#FFFFFF" opacity={0.62} />

        {/* Pure White Origami Paper-Boat Sail Hat perched proudly */}
        <G transform="translate(3, -34) rotate(-8)">
          <Polygon points="0,-18 -13,2 0,2" fill="#FFFFFF" />
          <Polygon points="0,-18 13,2 0,2" fill={`url(#${boatGradId})`} />
          <Polygon points="-22,1 22,1 15,11 -15,11" fill="#FFFFFF" />
          <Polygon points="-15,11 15,11 22,1 7,6 -7,6" fill="#A5DFFF" opacity={0.85} />
          <Circle cx={0} cy={-18} r={2.5} fill="#38BDF8" />
        </G>

        {/* Warm pink blush cheeks */}
        <Ellipse cx={-19} cy={11} rx={6} ry={3.4} fill="#FFB3DF" opacity={0.72} />
        <Ellipse cx={19} cy={11} rx={6} ry={3.4} fill="#FFB3DF" opacity={0.72} />

        {/* Big glossy character eyes */}
        {mood === 'happy' ? (
          <G>
            <Path
              d="M-16 0 Q-10.5 -8 -5 0"
              stroke="#19081A"
              strokeWidth={3.4}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M5 0 Q10.5 -8 16 0"
              stroke="#19081A"
              strokeWidth={3.4}
              strokeLinecap="round"
              fill="none"
            />
            <Path d="M-6.5 8 Q0 16 6.5 8 Z" fill="#FFFFFF" />
          </G>
        ) : mood === 'curious' ? (
          <G>
            <Rect x={-15} y={-8.5} width={9} height={14} rx={4.5} fill="#19081A" />
            <Circle cx={-12} cy={-4.8} r={2.2} fill="#FFFFFF" />
            <Circle cx={10.5} cy={-2} r={6.6} fill="#19081A" />
            <Circle cx={8.2} cy={-4.8} r={2.4} fill="#FFFFFF" />
            <Circle cx={12.8} cy={0.6} r={1.1} fill="#FFFFFF" />
            <Circle cx={0} cy={11} r={3} fill="#19081A" />
          </G>
        ) : mood === 'encourage' ? (
          <G>
            <Path
              d="M-16 -1 Q-10.5 -7 -5 -1"
              stroke="#19081A"
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
            <Rect x={6} y={-8.5} width={9} height={14.5} rx={4.5} fill="#19081A" />
            <Circle cx={9} cy={-4.8} r={2.2} fill="#FFFFFF" />
            <Circle cx={12} cy={1.2} r={1.1} fill="#FFFFFF" />
            <Path
              d="M-5.5 8.5 Q0 14.5 5.5 8.5"
              stroke="#19081A"
              strokeWidth={2.8}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        ) : (
          <G>
            <Rect x={-15.5} y={-8.5} width={9} height={14.5} rx={4.5} fill="#19081A" />
            <Circle cx={-12.4} cy={-4.8} r={2.2} fill="#FFFFFF" />
            <Circle cx={-9.4} cy={1.4} r={1.1} fill="#FFFFFF" />

            <Rect x={6.5} y={-8.5} width={9} height={14.5} rx={4.5} fill="#19081A" />
            <Circle cx={9.5} cy={-4.8} r={2.2} fill="#FFFFFF" />
            <Circle cx={12.5} cy={1.4} r={1.1} fill="#FFFFFF" />

            <Path
              d="M-5 9.5 Q0 14 5 9.5"
              stroke="#19081A"
              strokeWidth={2.7}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        )}

        {/* Stage 3+ floating sky-blue starlet */}
        {evolution.stage >= 3 ? (
          <Polygon
            points="40,-24 42,-19 47,-17 42,-15 40,-10 38,-15 33,-17 38,-19"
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
          <View style={[styles.compactBubble, { backgroundColor: palette.surface }]}>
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
      <View
        style={
          Platform.OS === 'web' && size === 'hero'
            ? ({ animation: 'sloFloat 4.2s ease-in-out infinite' } as unknown as ViewStyle)
            : null
        }
      >
        {svgElement}
      </View>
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
