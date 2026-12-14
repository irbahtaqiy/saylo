import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { ActionButton } from './Primitives';
import { CheckMarkIcon, CloseIcon } from './SayloIcons';
import { FlameIcon, ShieldFreezeIcon } from './StreakIcons';
import type { StreakSnapshot } from '../../engine/streak';
import type { SayloPalette } from '../../theme/tokens';

interface StreakModalSheetProps {
  visible: boolean;
  onClose: () => void;
  streak: StreakSnapshot;
  palette: SayloPalette;
  onQuickAction: () => void;
  onRepairStreak: () => void;
}

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

/**
 * Interactive Mobile Bottom Sheet for Streak Continuity, 28-Day Heatmap,
 * 100% Free Streak Freeze Shields, Empathetic Repair & 3 Daily Quests.
 */
export function StreakModalSheet({
  visible,
  onClose,
  streak,
  palette,
  onQuickAction,
  onRepairStreak,
}: StreakModalSheetProps) {
  const statusHeadline =
    streak.status === 'lit'
      ? 'Flame lit for today!'
      : streak.status === 'frozen'
      ? 'Protected by Free Shield'
      : streak.status === 'repairable'
      ? 'Repair your streak calmly'
      : streak.status === 'at_risk'
      ? '1 quick drill keeps it alive'
      : 'Start your streak today';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: palette.surface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.borderControl }]} />

          <View style={styles.headerRow}>
            <Text
              style={{
                color: palette.ink,
                fontSize: 20,
                fontWeight: '800',
                fontFamily: DISPLAY_FONT,
              }}
            >
              Daily Streak
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close streak details"
              style={[styles.closeBtn, { backgroundColor: palette.surfaceAlt }]}
            >
              <CloseIcon size={17} color={palette.ink} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Hero Flame Counter */}
            <View
              style={[
                styles.heroCard,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <View
                style={[
                  styles.flameHalo,
                  {
                    backgroundColor: streak.practicedToday
                      ? palette.accentSoft
                      : palette.primarySoft,
                  },
                ]}
              >
                <FlameIcon size={38} lit={streak.practicedToday} />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 30,
                    fontWeight: '800',
                    fontFamily: DISPLAY_FONT,
                    fontVariant: ['tabular-nums'],
                    lineHeight: 34,
                  }}
                >
                  {streak.displayStreak} {streak.displayStreak === 1 ? 'Day' : 'Days'}
                </Text>
                <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '800', marginTop: 2 }}>
                  {streak.tierLabel} · {statusHeadline}
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                  Next milestone: {streak.nextMilestone} days
                </Text>
              </View>
            </View>

            {/* 100% Free Streak Freeze Shield Bar */}
            <View
              style={[
                styles.shieldRow,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <ShieldFreezeIcon size={22} color={palette.primaryInk} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '800' }}>
                  {streak.freezesAvailable} Free Streak {streak.freezesAvailable === 1 ? 'Shield' : 'Shields'}
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                  Auto-protects 1 missed day. Earned free every 5 lessons, never sold.
                </Text>
              </View>
            </View>

            {/* 28-Day GitHub-Style Activity Heatmap */}
            <View style={styles.section}>
              <View style={styles.sectionHead}>
                <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800' }}>
                  Last 28 Days
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
                  {streak.monthCells.filter((c) => c.status === 'lit').length} active days
                </Text>
              </View>

              <View style={styles.heatmapGrid}>
                {streak.monthCells.map((cell) => {
                  const bg =
                    cell.status === 'lit'
                      ? cell.xp >= 40
                        ? palette.accentPop
                        : palette.primaryBright
                      : cell.status === 'frozen'
                      ? palette.primarySoft
                      : palette.surfaceAlt;

                  return (
                    <View
                      key={cell.dateKey}
                      style={[
                        styles.heatCell,
                        {
                          backgroundColor: bg,
                          borderColor: cell.isToday
                            ? palette.primaryInk
                            : cell.status === 'frozen'
                            ? palette.primaryBright
                            : palette.borderSubtle,
                          borderWidth: cell.isToday ? 2 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color:
                            cell.status === 'lit'
                              ? '#FFFFFF'
                              : cell.isToday
                              ? palette.ink
                              : palette.inkMuted,
                          fontSize: 10.5,
                          fontWeight: cell.isToday || cell.status === 'lit' ? '800' : '600',
                          fontVariant: ['tabular-nums'],
                        }}
                      >
                        {cell.dayNumber}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* 3 Daily Quests */}
            <View style={styles.section}>
              <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800', marginBottom: 8 }}>
                Today’s Quests
              </Text>
              <View style={{ gap: 8 }}>
                {streak.dailyQuests.map((q) => {
                  const pct = Math.min(100, Math.round((q.current / q.target) * 100));
                  return (
                    <View
                      key={q.id}
                      style={[
                        styles.questCard,
                        {
                          backgroundColor: palette.surfaceAlt,
                          borderColor: q.completed ? palette.primaryBright : palette.borderSubtle,
                        },
                      ]}
                    >
                      <View style={styles.questTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '800' }}>
                            {q.title}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                            {q.subtitle}
                          </Text>
                        </View>
                        {q.completed ? (
                          <View style={[styles.questDoneBadge, { backgroundColor: palette.primaryBright }]}>
                            <CheckMarkIcon size={13} color="#051928" />
                          </View>
                        ) : (
                          <Text
                            style={{
                              color: palette.primaryInk,
                              fontSize: 12,
                              fontWeight: '800',
                              fontVariant: ['tabular-nums'],
                            }}
                          >
                            +{q.xpReward} XP
                          </Text>
                        )}
                      </View>
                      <View style={[styles.questTrack, { backgroundColor: palette.surface }]}>
                        <View
                          style={[
                            styles.questFill,
                            {
                              backgroundColor: q.completed ? palette.accentPop : palette.primaryBright,
                              width: `${Math.max(6, pct)}%`,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Empathetic Repair or Quick Action CTA */}
            {streak.status === 'repairable' ? (
              <ActionButton
                label="Repair streak free (+15 XP)"
                onPress={onRepairStreak}
                palette={palette}
                variant="primary"
              />
            ) : !streak.practicedToday ? (
              <ActionButton
                label="Start 1-min practice to light flame"
                onPress={onQuickAction}
                palette={palette}
                variant="primary"
              />
            ) : (
              <ActionButton
                label="Keep going"
                onPress={onClose}
                palette={palette}
                variant="outline"
              />
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 34, 58, 0.36)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 430,
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  body: {
    gap: 14,
    paddingBottom: 8,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  flameHalo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  section: {
    marginTop: 2,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heatCell: {
    width: '12.6%',
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  questTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  questDoneBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  questFill: {
    height: '100%',
    borderRadius: 3,
  },
});
