import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import type { SkillRadarScores } from '../../engine/streak';
import type { SayloPalette } from '../../theme/tokens';

interface SkillRadarChartProps {
  scores: SkillRadarScores;
  palette: SayloPalette;
}

const AXES: { key: keyof SkillRadarScores; label: string }[] = [
  { key: 'grammar', label: 'Grammar' },
  { key: 'speaking', label: 'Speaking' },
  { key: 'vocabulary', label: 'Vocab' },
  { key: 'dialogues', label: 'Scenes' },
  { key: 'consistency', label: 'Streak' },
];

const CX = 110;
const CY = 104;
const MAX_R = 68;

function polarPoint(index: number, ratio: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / AXES.length;
  return {
    x: CX + Math.cos(angle) * MAX_R * ratio,
    y: CY + Math.sin(angle) * MAX_R * ratio,
  };
}

function buildRingPoints(ratio: number): string {
  return AXES.map((_, i) => {
    const p = polarPoint(i, ratio);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');
}

/**
 * Pure solid SVG 5-Pillar CEFR Skill Radar (zero url(#) gradient IDs).
 */
export function SkillRadarChart({ scores, palette }: SkillRadarChartProps) {
  const dataPoints = AXES.map((axis, i) => {
    const val = Math.max(12, Math.min(100, scores[axis.key])) / 100;
    return polarPoint(i, val);
  });
  const dataPolygon = dataPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <View style={styles.wrap}>
      <View style={styles.chartBox}>
        <Svg width={220} height={206} viewBox="0 0 220 206" fill="none">
          {[0.33, 0.66, 1].map((ring) => (
            <Polygon
              key={ring}
              points={buildRingPoints(ring)}
              stroke={palette.borderSubtle}
              strokeWidth={1.25}
              fill={ring === 1 ? palette.surfaceAlt : 'none'}
              fillOpacity={ring === 1 ? 0.45 : 0}
            />
          ))}

          {AXES.map((axis, i) => {
            const outer = polarPoint(i, 1);
            return (
              <Line
                key={axis.key}
                x1={CX}
                y1={CY}
                x2={outer.x}
                y2={outer.y}
                stroke={palette.borderSubtle}
                strokeWidth={1}
              />
            );
          })}

          <Polygon
            points={dataPolygon}
            fill="#38BDF8"
            fillOpacity={0.28}
            stroke="#0284C7"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />

          {dataPoints.map((pt, i) => (
            <Circle
              key={AXES[i].key}
              cx={pt.x}
              cy={pt.y}
              r={4.2}
              fill={i === 4 ? '#FF2E93' : '#0284C7'}
              stroke={palette.surface}
              strokeWidth={1.6}
            />
          ))}
        </Svg>
      </View>

      <View style={styles.legendGrid}>
        {AXES.map((axis) => (
          <View
            key={axis.key}
            style={[
              styles.legendItem,
              { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
            ]}
          >
            <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
              {axis.label}
            </Text>
            <Text
              style={{
                color: axis.key === 'consistency' ? palette.accentPop : palette.ink,
                fontSize: 14,
                fontWeight: '800',
                fontVariant: ['tabular-nums'],
                marginTop: 1,
              }}
            >
              {scores[axis.key]}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 10,
  },
  chartBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 7,
    width: '100%',
  },
  legendItem: {
    minWidth: 58,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
});
