import React, { useMemo, useState } from 'react';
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
import { AwardMedalIcon, CheckMarkIcon, CloseIcon, SparkStarIcon } from './SayloIcons';
import { ShieldFreezeIcon, StreakGoalRing } from './StreakIcons';
import type { StreakDayCell, StreakSnapshot } from '../../engine/streak';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import type { SayloPalette } from '../../theme/tokens';

interface StreakModalSheetProps {
  visible: boolean;
  onClose: () => void;
  streak: StreakSnapshot;
  palette: SayloPalette;
  onQuickAction: () => void;
  onRepairStreak: () => void;
}

type StreakTab = 'overview' | 'calendar' | 'milestones';

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const WEEK_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/**
 * Flagship Duolingo + Apple-Fitness Inspired Streak Hub:
 * - Animated Daily Goal Ring around breathing Saylo Flame
 * - Clean 3-tab structure (Overview / Calendar / Milestones) so zero wall-of-scroll
 * - Interactive 28-day calendar with tap-any-day activity inspection
 * - 100% Free Streak Shield Vault + Streak Society Milestone Ladder
 */
export function StreakModalSheet({
  visible,
  onClose,
  streak,
  palette,
  onQuickAction,
  onRepairStreak,
}: StreakModalSheetProps) {
  const [tab, setTab] = useState<StreakTab>('overview');
  const [selectedCell, setSelectedCell] = useState<StreakDayCell | null>(null);

  const inspectedCell = useMemo(
    () => selectedCell ?? streak.monthCells[streak.monthCells.length - 1] ?? null,
    [selectedCell, streak.monthCells]
  );

  const statusHeadline =
    streak.status === 'lit'
      ? 'Flame lit for today!'
      : streak.status === 'frozen'
      ? 'Protected by Free Shield'
      : streak.status === 'repairable'
      ? 'Calmly repair your streak'
      : streak.status === 'at_risk'
      ? '1 quick lesson keeps it alive'
      : 'Complete 1 step to ignite';

  const shieldSlots = [0, 1, 2];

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

          {/* Top Bar */}
          <View style={styles.headerRow}>
            <Text
              style={{
                color: palette.ink,
                fontSize: 20,
                fontWeight: '800',
                fontFamily: DISPLAY_FONT,
                letterSpacing: -0.4,
              }}
            >
              Streak<Text style={{ color: palette.accentPop }}>.</Text>
            </Text>

            <Pressable
              onPress={() => {
                playTapPop();
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel="Close streak details"
              style={[styles.closeBtn, { backgroundColor: palette.surfaceAlt }]}
            >
              <CloseIcon size={17} color={palette.ink} />
            </Pressable>
          </View>

          {/* Compact Hero Flame Stage with Daily Goal Ring */}
          <View
            style={[
              styles.heroStage,
              {
                backgroundColor: palette.surfaceAlt,
                borderColor: streak.practicedToday ? palette.accentPop : palette.borderSubtle,
              },
            ]}
          >
            <StreakGoalRing
              size={84}
              progressPct={streak.dailyGoalPercent}
              lit={streak.practicedToday}
              trackColor={palette.surface}
              ringColor={streak.practicedToday ? palette.accentPop : palette.primaryBright}
            />

            <View style={{ flex: 1 }}>
              <View style={styles.heroCountRow}>
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 32,
                    fontWeight: '800',
                    fontFamily: DISPLAY_FONT,
                    fontVariant: ['tabular-nums'],
                    lineHeight: 36,
                  }}
                >
                  {streak.displayStreak}
                </Text>
                <Text
                  style={{
                    color: palette.inkMuted,
                    fontSize: 15,
                    fontWeight: '700',
                    marginLeft: 6,
                    marginTop: 7,
                  }}
                >
                  {streak.displayStreak === 1 ? 'day' : 'days'}
                </Text>
              </View>

              <View
                style={[
                  styles.tierBadge,
                  {
                    backgroundColor: streak.practicedToday
                      ? palette.accentSoft
                      : palette.primarySoft,
                  },
                ]}
              >
                <Text
                  style={{
                    color: streak.practicedToday
                      ? palette.accentSoftText
                      : palette.primarySoftText,
                    fontSize: 11.5,
                    fontWeight: '800',
                  }}
                >
                  {streak.tierLabel}
                </Text>
              </View>

              <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 5 }}>
                {statusHeadline} · {streak.todayMinutes}/{streak.dailyGoalMinutes}m today
              </Text>
            </View>
          </View>

          {/* 3-Metric Momentum Strip */}
          <View style={styles.metricStrip}>
            <View style={[styles.metricPill, { backgroundColor: palette.surfaceAlt }]}>
              <Text style={[styles.metricNum, { color: palette.ink }]}>
                {streak.longestStreak}d
              </Text>
              <Text style={[styles.metricLabel, { color: palette.inkMuted }]}>Best</Text>
            </View>
            <View style={[styles.metricPill, { backgroundColor: palette.surfaceAlt }]}>
              <Text style={[styles.metricNum, { color: palette.primaryInk }]}>
                {streak.weeklyXp} XP
              </Text>
              <Text style={[styles.metricLabel, { color: palette.inkMuted }]}>7 Days</Text>
            </View>
            <View style={[styles.metricPill, { backgroundColor: palette.surfaceAlt }]}>
              <Text style={[styles.metricNum, { color: palette.accentPop }]}>
                {streak.freezesAvailable}/3
              </Text>
              <Text style={[styles.metricLabel, { color: palette.inkMuted }]}>Shields</Text>
            </View>
          </View>

          {/* Sleek iOS-Style Segmented Control */}
          <View style={[styles.segmentBar, { backgroundColor: palette.surfaceAlt }]}>
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'calendar', label: 'Calendar' },
                { id: 'milestones', label: 'Badges' },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setTab(item.id);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.segmentBtn,
                    active
                      ? [
                          styles.segmentActive,
                          { backgroundColor: palette.surface },
                          Platform.OS === 'web'
                            ? ({
                                boxShadow: '0 2px 8px rgba(14, 116, 178, 0.10)',
                              } as unknown as ViewStyle)
                            : null,
                        ]
                      : null,
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.primarySoftText : palette.inkMuted,
                      fontSize: 13,
                      fontWeight: active ? '800' : '600',
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* TAB 1: OVERVIEW (Connected 7-Day Chain + Daily Quests) */}
            {tab === 'overview' ? (
              <>
                <View
                  style={[
                    styles.groupCard,
                    { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
                  ]}
                >
                  <View style={styles.sectionHead}>
                    <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
                      Last 7 Days
                    </Text>
                    <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '700' }}>
                      {streak.weekCells.filter((c) => c.status === 'lit').length}/7 active
                    </Text>
                  </View>

                  <View style={styles.chainContainer}>
                    {/* Connector lines rendered cleanly BEHIND all day circles */}
                    <View pointerEvents="none" style={styles.chainLinesLayer}>
                      {streak.weekCells.slice(1).map((cell, idx) => {
                        const prevLit = streak.weekCells[idx].status === 'lit';
                        const isLit = cell.status === 'lit';
                        return (
                          <View
                            key={`seg-${cell.dateKey}`}
                            style={[
                              styles.chainSegment,
                              {
                                backgroundColor:
                                  isLit && prevLit ? palette.accentPop : palette.borderSubtle,
                              },
                            ]}
                          />
                        );
                      })}
                    </View>

                    <View style={styles.chainRow}>
                      {streak.weekCells.map((cell) => {
                        const isLit = cell.status === 'lit';
                        const isFrozen = cell.status === 'frozen';

                        return (
                          <View key={cell.dateKey} style={styles.chainCol}>
                            <View
                              style={[
                                styles.chainNode,
                                {
                                  backgroundColor: isLit
                                    ? palette.accentPop
                                    : isFrozen
                                    ? palette.primarySoft
                                    : palette.surface,
                                  borderColor: cell.isToday
                                    ? palette.primaryBright
                                    : isLit
                                    ? palette.accentPop
                                    : isFrozen
                                    ? palette.primaryBright
                                    : palette.borderSubtle,
                                  borderWidth: cell.isToday ? 2.2 : 1.5,
                                },
                              ]}
                            >
                              {isLit ? (
                                <CheckMarkIcon size={12} color="#FFFFFF" />
                              ) : (
                                <Text
                                  style={{
                                    color: cell.isToday ? palette.primaryInk : palette.inkMuted,
                                    fontSize: 11,
                                    fontWeight: '800',
                                  }}
                                >
                                  {cell.dayNumber}
                                </Text>
                              )}
                            </View>
                            <Text
                              style={{
                                color: cell.isToday ? palette.primaryInk : palette.inkMuted,
                                fontSize: 10.5,
                                fontWeight: cell.isToday ? '800' : '600',
                                marginTop: 4,
                              }}
                            >
                              {cell.shortLabel}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                </View>

                {/* Daily Quests */}
                <View style={styles.questList}>
                  <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800' }}>
                    Today’s Quests
                  </Text>
                  {streak.dailyQuests.map((q) => {
                    const pct = Math.min(100, Math.round((q.current / q.target) * 100));
                    return (
                      <View
                        key={q.id}
                        style={[
                          styles.questCard,
                          {
                            backgroundColor: palette.surfaceAlt,
                            borderColor: q.completed
                              ? palette.primaryBright
                              : palette.borderSubtle,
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
                            <View
                              style={[
                                styles.questDoneBadge,
                                { backgroundColor: palette.primaryBright },
                              ]}
                            >
                              <CheckMarkIcon size={13} color="#072B47" />
                            </View>
                          ) : (
                            <View
                              style={[
                                styles.xpPill,
                                { backgroundColor: palette.primarySoft },
                              ]}
                            >
                              <Text
                                style={{
                                  color: palette.primarySoftText,
                                  fontSize: 11.5,
                                  fontWeight: '800',
                                  fontVariant: ['tabular-nums'],
                                }}
                              >
                                +{q.xpReward} XP
                              </Text>
                            </View>
                          )}
                        </View>

                        <View style={[styles.questTrack, { backgroundColor: palette.surface }]}>
                          <View
                            style={[
                              styles.questFill,
                              {
                                backgroundColor: q.completed
                                  ? palette.accentPop
                                  : palette.primaryBright,
                                width: `${Math.max(8, pct)}%`,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </>
            ) : null}

            {/* TAB 2: INTERACTIVE 28-DAY CALENDAR + FREE SHIELD VAULT */}
            {tab === 'calendar' ? (
              <>
                <View
                  style={[
                    styles.groupCard,
                    { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
                  ]}
                >
                  <View style={styles.sectionHead}>
                    <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
                      28-Day Activity
                    </Text>
                    <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
                      Tap any day to inspect
                    </Text>
                  </View>

                  <View style={styles.weekHeaderGrid}>
                    {WEEK_HEADERS.map((lbl, idx) => (
                      <Text
                        key={`${lbl}-${idx}`}
                        style={[styles.weekHdrLbl, { color: palette.inkMuted }]}
                      >
                        {lbl}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.heatmapGrid}>
                    {streak.monthCells.map((cell) => {
                      const isSelected = inspectedCell?.dateKey === cell.dateKey;
                      const bg =
                        cell.status === 'lit'
                          ? cell.xp >= 40
                            ? palette.accentPop
                            : palette.primaryBright
                          : cell.status === 'frozen'
                          ? palette.primarySoft
                          : palette.surface;

                      return (
                        <Pressable
                          key={cell.dateKey}
                          onPress={() => {
                            playTapPop();
                            setSelectedCell(cell);
                          }}
                          accessibilityRole="button"
                          accessibilityLabel={`Inspect ${cell.dateKey}`}
                          style={[
                            styles.heatCell,
                            {
                              backgroundColor: bg,
                              borderColor: isSelected
                                ? palette.primaryInk
                                : cell.isToday
                                ? palette.primaryBright
                                : palette.borderSubtle,
                              borderWidth: isSelected || cell.isToday ? 2 : 1,
                            },
                            Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                          ]}
                        >
                          <Text
                            style={{
                              color:
                                cell.status === 'lit'
                                  ? cell.xp >= 40
                                    ? '#FFFFFF'
                                    : '#072B47'
                                  : cell.isToday
                                  ? palette.primaryInk
                                  : palette.inkMuted,
                              fontSize: 11,
                              fontWeight:
                                isSelected || cell.isToday || cell.status === 'lit'
                                  ? '800'
                                  : '600',
                              fontVariant: ['tabular-nums'],
                            }}
                          >
                            {cell.dayNumber}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {/* Selected Day Inspector Pill */}
                  {inspectedCell ? (
                    <View
                      style={[
                        styles.dayInspector,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.borderSubtle,
                        },
                      ]}
                    >
                      <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '800' }}>
                        {inspectedCell.isToday ? 'Today' : inspectedCell.dateKey}
                      </Text>
                      <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '700' }}>
                        {inspectedCell.status === 'lit'
                          ? `${inspectedCell.xp} XP · ${inspectedCell.minutes}m · ${inspectedCell.lessons} lesson`
                          : inspectedCell.status === 'frozen'
                          ? 'Protected by Free Shield'
                          : inspectedCell.isToday
                          ? 'Waiting for first spark'
                          : 'Rest day'}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Free Streak Freeze Shield Vault */}
                <View
                  style={[
                    styles.groupCard,
                    { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
                  ]}
                >
                  <View style={styles.sectionHead}>
                    <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
                      Free Shield Vault
                    </Text>
                    <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                      100% Free Forever
                    </Text>
                  </View>

                  <View style={styles.shieldSlotRow}>
                    {shieldSlots.map((slotIdx) => {
                      const equipped = slotIdx < streak.freezesAvailable;
                      return (
                        <View
                          key={slotIdx}
                          style={[
                            styles.shieldSlot,
                            {
                              backgroundColor: equipped ? palette.primarySoft : palette.surface,
                              borderColor: equipped
                                ? palette.primaryBright
                                : palette.borderSubtle,
                            },
                          ]}
                        >
                          <ShieldFreezeIcon
                            size={24}
                            color={equipped ? palette.primaryInk : palette.inkMuted}
                            filled={equipped}
                          />
                          <Text
                            style={{
                              color: equipped ? palette.primarySoftText : palette.inkMuted,
                              fontSize: 11,
                              fontWeight: '700',
                              marginTop: 4,
                            }}
                          >
                            {equipped ? 'Ready' : 'Earn'}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 8 }}>
                    {streak.lessonsUntilNextShield === 0
                      ? 'Vault full (3/3). Auto-protects 1 missed day automatically.'
                      : `Complete ${streak.lessonsUntilNextShield} more lessons to earn another free shield.`}
                  </Text>
                </View>
              </>
            ) : null}

            {/* TAB 3: STREAK SOCIETY MILESTONE LADDER */}
            {tab === 'milestones' ? (
              <View style={styles.milestoneList}>
                {streak.milestones.map((m) => (
                  <View
                    key={m.days}
                    style={[
                      styles.milestoneCard,
                      {
                        backgroundColor: m.unlocked ? palette.accentSoft : palette.surfaceAlt,
                        borderColor: m.unlocked ? palette.accentPop : palette.borderSubtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.milestoneBadge,
                        {
                          backgroundColor: m.unlocked ? palette.accentPop : palette.primarySoft,
                        },
                      ]}
                    >
                      {m.unlocked ? (
                        <SparkStarIcon size={16} color="#FFFFFF" />
                      ) : (
                        <AwardMedalIcon size={17} color={palette.primaryInk} />
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={styles.milestoneHead}>
                        <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
                          {m.days}d · {m.title}
                        </Text>
                        <Text
                          style={{
                            color: m.unlocked ? palette.accent : palette.primaryInk,
                            fontSize: 11.5,
                            fontWeight: '800',
                          }}
                        >
                          {m.unlocked ? 'Unlocked' : `${m.remainingDays}d left`}
                        </Text>
                      </View>
                      <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                        {m.subtitle}
                      </Text>
                      <View
                        style={[
                          styles.questTrack,
                          { backgroundColor: palette.surface, marginTop: 7 },
                        ]}
                      >
                        <View
                          style={[
                            styles.questFill,
                            {
                              backgroundColor: m.unlocked
                                ? palette.accentPop
                                : palette.primaryBright,
                              width: `${Math.max(6, m.progressPct)}%`,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

          </ScrollView>

          {/* Pinned Sticky Bottom CTA (always visible cleanly without clipping) */}
          <View style={[styles.stickyFooter, { borderTopColor: palette.borderSubtle }]}>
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
                label="Keep momentum going"
                onPress={onClose}
                palette={palette}
                variant="primary"
              />
            )}
          </View>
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
    maxHeight: '90%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  heroStage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    borderWidth: 1.25,
    padding: 14,
  },
  heroCountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  tierBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 4,
  },
  metricStrip: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  metricPill: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  metricNum: {
    fontSize: 14.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  segmentBar: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 3,
    marginTop: 12,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    borderRadius: 11,
  },
  body: {
    gap: 12,
    paddingBottom: 6,
  },
  groupCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  chainContainer: {
    position: 'relative',
  },
  chainLinesLayer: {
    position: 'absolute',
    top: 15,
    left: 22,
    right: 22,
    flexDirection: 'row',
    height: 2.5,
  },
  chainSegment: {
    flex: 1,
    height: 2.5,
  },
  chainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chainCol: {
    flex: 1,
    alignItems: 'center',
  },
  chainNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyFooter: {
    paddingTop: 12,
    marginTop: 6,
    borderTopWidth: 1,
  },
  questList: {
    gap: 8,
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
  xpPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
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
  weekHeaderGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  weekHdrLbl: {
    width: '12.6%',
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '700',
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
  dayInspector: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shieldSlotRow: {
    flexDirection: 'row',
    gap: 8,
  },
  shieldSlot: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneList: {
    gap: 8,
  },
  milestoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
  },
  milestoneBadge: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
