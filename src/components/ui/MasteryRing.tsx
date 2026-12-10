import React, { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface MasteryRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  palette: SayloPalette;
}

// Calm circular mastery ring with Sky-Azure sweep and signature #D63694 milestone tip.
export function MasteryRing({
  percent,
  size = 64,
  strokeWidth = 6,
  palette,
}: MasteryRingProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `ringGrad_${uid}`;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const visualPct = clamped === 0 ? 6 : clamped;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - visualPct / 100);

  // Compute luminous #D63694 dot at the active ring tip (-90deg top start).
  const angleRad = ((visualPct / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = size / 2 + radius * Math.cos(angleRad);
  const tipY = size / 2 + radius * Math.sin(angleRad);

  return (
    <View
      style={[styles.ringWrap, { width: size, height: size }]}
      accessibilityLabel={`${clamped} percent track mastery`}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#38BDF8" />
            <Stop offset="100%" stopColor="#0277BD" />
          </LinearGradient>
        </Defs>

        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={palette.surfaceAlt}
          strokeWidth={strokeWidth}
        />

        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />

        <Circle
          cx={tipX}
          cy={tipY}
          r={strokeWidth * 0.56}
          fill={palette.accentPop}
        />
      </Svg>

      <Text
        style={[
          styles.pctText,
          {
            color: palette.ink,
            fontSize: size >= 64 ? 14 : 12,
          },
        ]}
      >
        {clamped}%
      </Text>
    </View>
  );
}

interface CalmRhythmStripProps {
  currentStreak: number;
  dailyMinutes: number;
  palette: SayloPalette;
}

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

// Gentler Streak & Amie-inspired 7-day calm visual rhythm (celebrates active days with zero guilt).
export function CalmRhythmStrip({
  currentStreak,
  dailyMinutes,
  palette,
}: CalmRhythmStripProps) {
  const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0 .. Sun=6
  const activeCount = Math.min(7, Math.max(0, currentStreak));

  return (
    <View style={styles.rhythmRow}>
      <View style={styles.dayDots}>
        {WEEK_LABELS.map((day, idx) => {
          const isToday = idx === todayIdx;
          const isFilled =
            activeCount > 0 && idx <= todayIdx && todayIdx - idx < activeCount;

          return (
            <View key={`${day}-${idx}`} style={styles.dayCell}>
              <View
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: isFilled
                      ? isToday
                        ? palette.accentPop
                        : palette.primaryBright
                      : isToday
                      ? palette.primarySoft
                      : palette.surfaceAlt,
                    borderColor: isToday ? palette.accentPop : 'transparent',
                    borderWidth: isToday && !isFilled ? 1.5 : 0,
                  },
                ]}
              />
              <Text
                style={{
                  color: isToday ? palette.ink : palette.inkMuted,
                  fontSize: 10.5,
                  fontWeight: isToday ? '800' : '600',
                  marginTop: 3,
                }}
              >
                {day}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={[styles.goalChip, { backgroundColor: palette.primarySoft }]}>
        <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '700' }}>
          {dailyMinutes}m goal
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pctText: {
    position: 'absolute',
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  rhythmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 14,
  },
  dayDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  dayCell: {
    alignItems: 'center',
  },
  dayPill: {
    width: 18,
    height: 8,
    borderRadius: 4,
  },
  goalChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
});
