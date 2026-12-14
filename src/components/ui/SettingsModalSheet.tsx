import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { ActionButton } from './Primitives';
import {
  CheckMarkIcon,
  ChevronRightIcon,
  CloseIcon,
  SoundToggleIcon,
  ThemeToggleIcon,
} from './SayloIcons';
import { triggerHaptic } from '../../services/haptics';
import { isSoundMuted, playTapPop, setSoundMuted } from '../../services/sound';
import { RADII, type SayloPalette } from '../../theme/tokens';
import type {
  AgeGroup,
  FontScale,
  LearnerProfile,
  NativeLanguage,
} from '../../types/saylo';

interface SettingsModalSheetProps {
  visible: boolean;
  onClose: () => void;
  profile: LearnerProfile;
  palette: SayloPalette;
  onUpdateProfile: (patch: Partial<LearnerProfile>) => Promise<void>;
  onRerunOnboarding: () => void;
  onResetData: () => Promise<void>;
}

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const LANG_OPTIONS: { id: NativeLanguage; label: string }[] = [
  { id: 'id', label: 'Indonesia' },
  { id: 'ja', label: 'Japan' },
  { id: 'es', label: 'Spanish' },
  { id: 'pt', label: 'Portuguese' },
  { id: 'vi', label: 'Vietnamese' },
  { id: 'global', label: 'Global' },
];

const AGE_OPTIONS: { id: AgeGroup; label: string }[] = [
  { id: 'under_18', label: 'Under 18' },
  { id: '18_35', label: '18-35' },
  { id: '36_55', label: '36-55' },
  { id: '55_plus', label: '55+' },
];

const SCALE_OPTIONS: { id: FontScale; label: string }[] = [
  { id: 'standard', label: 'Std' },
  { id: 'large', label: 'Large' },
  { id: 'extra_large', label: 'XL' },
];

const GOAL_OPTIONS: { mins: 5 | 10 | 20; label: string }[] = [
  { mins: 5, label: '5m' },
  { mins: 10, label: '10m' },
  { mins: 20, label: '20m' },
];

/**
 * Tactile native-style animated pill switch (60fps spring thumb).
 */
function SayloSwitch({
  value,
  onToggle,
  palette,
  accessibilityLabel,
}: {
  value: boolean;
  onToggle: () => void;
  palette: SayloPalette;
  accessibilityLabel: string;
}) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      speed: 26,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [value, anim]);

  const thumbX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <Pressable
      onPress={() => {
        playTapPop();
        triggerHaptic('light');
        onToggle();
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.switchTrack,
        {
          backgroundColor: value ? palette.primaryBright : palette.borderSubtle,
        },
        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
      ]}
    >
      <Animated.View
        style={[
          styles.switchThumb,
          {
            transform: [{ translateX: thumbX }],
          },
        ]}
      />
    </Pressable>
  );
}

/**
 * Apple-iOS / Duolingo-grade Grouped Mobile Settings Sheet:
 * Clean grouped white cards on whisper pastel sky sheet, animated pill switches,
 * sleek segmented controls, and expandable inline pickers (zero giant radio-box soup!).
 */
export function SettingsModalSheet({
  visible,
  onClose,
  profile,
  palette,
  onUpdateProfile,
  onRerunOnboarding,
  onResetData,
}: SettingsModalSheetProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [openPicker, setOpenPicker] = useState<'none' | 'lang' | 'age'>('none');
  const [confirmReset, setConfirmReset] = useState(false);
  const [soundMuted, setSoundMutedState] = useState(isSoundMuted());

  useEffect(() => {
    if (visible) {
      setNameDraft(profile.displayName);
      setEditingName(false);
      setOpenPicker('none');
      setConfirmReset(false);
    }
  }, [visible, profile.displayName]);

  const activeLangLabel =
    LANG_OPTIONS.find((l) => l.id === profile.nativeLanguage)?.label ?? 'Global';
  const activeAgeLabel =
    AGE_OPTIONS.find((a) => a.id === profile.ageGroup)?.label ?? '18-35';
  const initialLetter = (profile.displayName.trim()[0] || 'S').toUpperCase();

  const sheetCanvas = palette.mode === 'dark' ? '#091526' : '#F3FAFF';

  const handleSaveName = async () => {
    const clean = nameDraft.trim() || 'Sailor';
    setNameDraft(clean);
    await onUpdateProfile({ displayName: clean });
    setEditingName(false);
  };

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
              backgroundColor: sheetCanvas,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.borderControl }]} />

          {/* Clean Sheet Header */}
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
              Settings<Text style={{ color: palette.accentPop }}>.</Text>
            </Text>

            <Pressable
              onPress={() => {
                playTapPop();
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel="Close settings"
              style={[styles.closeBtn, { backgroundColor: palette.surface }]}
            >
              <CloseIcon size={17} color={palette.ink} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollBody}
          >
            {/* GROUP 1: PROFILE MINI-CARD */}
            <View
              style={[
                styles.groupCard,
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
              ]}
            >
              <View style={styles.profileRow}>
                <View style={[styles.avatarCircle, { backgroundColor: palette.primarySoft }]}>
                  <Text
                    style={{
                      color: palette.primarySoftText,
                      fontSize: 18,
                      fontWeight: '800',
                      fontFamily: DISPLAY_FONT,
                    }}
                  >
                    {initialLetter}
                  </Text>
                  <View style={[styles.avatarPinkDot, { backgroundColor: palette.accentPop }]} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800' }}>
                    {profile.displayName}
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                    CEFR {profile.cefrLevel} · {profile.dailyMinutes} min/day
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    setEditingName((v) => !v);
                  }}
                  accessibilityRole="button"
                  style={[
                    styles.editPill,
                    { backgroundColor: palette.primarySoft },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.primarySoftText, fontSize: 12.5, fontWeight: '800' }}>
                    {editingName ? 'Cancel' : 'Edit'}
                  </Text>
                </Pressable>
              </View>

              {editingName ? (
                <View style={[styles.editNameBar, { borderTopColor: palette.borderSubtle }]}>
                  <TextInput
                    value={nameDraft}
                    onChangeText={setNameDraft}
                    placeholder="Your name"
                    placeholderTextColor={palette.inkMuted}
                    accessibilityLabel="Display name"
                    style={[
                      styles.nameInput,
                      {
                        backgroundColor: palette.surfaceAlt,
                        borderColor: palette.borderControl,
                        color: palette.ink,
                      },
                    ]}
                    autoFocus
                    onSubmitEditing={() => void handleSaveName()}
                  />
                  <ActionButton
                    label="Save"
                    onPress={() => void handleSaveName()}
                    palette={palette}
                    variant="primary"
                    fontSize={13.5}
                    style={{ minHeight: 44, paddingVertical: 10, paddingHorizontal: 16 }}
                  />
                </View>
              ) : null}
            </View>

            {/* GROUP 2: LEARNING PREFERENCES */}
            <Text style={[styles.groupTitle, { color: palette.inkMuted }]}>LEARNING</Text>
            <View
              style={[
                styles.groupCard,
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
              ]}
            >
              {/* Daily Goal Segmented Row */}
              <View style={styles.settingRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: palette.ink }]}>Daily goal</Text>
                  <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                    Updates streak ring & quests
                  </Text>
                </View>
                <View style={[styles.segmentControl, { backgroundColor: palette.surfaceAlt }]}>
                  {GOAL_OPTIONS.map((opt) => {
                    const active = profile.dailyMinutes === opt.mins;
                    return (
                      <Pressable
                        key={opt.mins}
                        onPress={() => {
                          playTapPop();
                          triggerHaptic('light');
                          void onUpdateProfile({ dailyMinutes: opt.mins });
                        }}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        style={[
                          styles.segItem,
                          active
                            ? [
                                styles.segItemActive,
                                { backgroundColor: palette.primary },
                              ]
                            : null,
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text
                          style={{
                            color: active ? palette.primaryText : palette.inkMuted,
                            fontSize: 12,
                            fontWeight: active ? '800' : '600',
                          }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.hairline, { backgroundColor: palette.borderSubtle }]} />

              {/* Translation Language Expandable Row */}
              <Pressable
                onPress={() => {
                  playTapPop();
                  setOpenPicker((p) => (p === 'lang' ? 'none' : 'lang'));
                }}
                accessibilityRole="button"
                accessibilityLabel="Choose translation language"
                style={({ pressed }) => [
                  styles.settingRow,
                  { opacity: pressed ? 0.78 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: palette.ink }]}>Translation language</Text>
                  <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                    Tap-word glosses & grammar notes
                  </Text>
                </View>
                <View style={styles.valueWrap}>
                  <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '700' }}>
                    {activeLangLabel}
                  </Text>
                  <ChevronRightIcon size={15} color={palette.inkMuted} />
                </View>
              </Pressable>

              {openPicker === 'lang' ? (
                <View style={[styles.inlinePicker, { backgroundColor: palette.surfaceAlt }]}>
                  {LANG_OPTIONS.map((lang) => {
                    const selected = profile.nativeLanguage === lang.id;
                    return (
                      <Pressable
                        key={lang.id}
                        onPress={() => {
                          playTapPop();
                          triggerHaptic('light');
                          void onUpdateProfile({ nativeLanguage: lang.id });
                          setOpenPicker('none');
                        }}
                        style={[
                          styles.pickerChip,
                          {
                            backgroundColor: selected ? palette.primary : palette.surface,
                            borderColor: selected ? palette.primaryDeep : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.primaryText : palette.ink,
                            fontSize: 13,
                            fontWeight: selected ? '800' : '600',
                          }}
                        >
                          {lang.label}
                        </Text>
                        {selected ? <CheckMarkIcon size={13} color={palette.primaryText} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              <View style={[styles.hairline, { backgroundColor: palette.borderSubtle }]} />

              {/* Age Tone Expandable Row */}
              <Pressable
                onPress={() => {
                  playTapPop();
                  setOpenPicker((p) => (p === 'age' ? 'none' : 'age'));
                }}
                accessibilityRole="button"
                accessibilityLabel="Choose age tone"
                style={({ pressed }) => [
                  styles.settingRow,
                  { opacity: pressed ? 0.78 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: palette.ink }]}>Age & tone</Text>
                  <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                    Adapts topic pacing & voice
                  </Text>
                </View>
                <View style={styles.valueWrap}>
                  <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '700' }}>
                    {activeAgeLabel}
                  </Text>
                  <ChevronRightIcon size={15} color={palette.inkMuted} />
                </View>
              </Pressable>

              {openPicker === 'age' ? (
                <View style={[styles.inlinePicker, { backgroundColor: palette.surfaceAlt }]}>
                  {AGE_OPTIONS.map((age) => {
                    const selected = profile.ageGroup === age.id;
                    return (
                      <Pressable
                        key={age.id}
                        onPress={() => {
                          playTapPop();
                          triggerHaptic('light');
                          void onUpdateProfile({ ageGroup: age.id });
                          setOpenPicker('none');
                        }}
                        style={[
                          styles.pickerChip,
                          {
                            backgroundColor: selected ? palette.primary : palette.surface,
                            borderColor: selected ? palette.primaryDeep : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.primaryText : palette.ink,
                            fontSize: 13,
                            fontWeight: selected ? '800' : '600',
                          }}
                        >
                          {age.label}
                        </Text>
                        {selected ? <CheckMarkIcon size={13} color={palette.primaryText} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>

            {/* GROUP 3: APPEARANCE & AUDIO */}
            <Text style={[styles.groupTitle, { color: palette.inkMuted }]}>DISPLAY & SOUND</Text>
            <View
              style={[
                styles.groupCard,
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
              ]}
            >
              {/* Night Sky Toggle Switch */}
              <View style={styles.settingRow}>
                <View style={styles.rowIconWrap}>
                  <View style={[styles.rowIconBox, { backgroundColor: palette.primarySoft }]}>
                    <ThemeToggleIcon
                      size={16}
                      color={palette.primaryInk}
                      isDark={profile.themeMode === 'dark'}
                    />
                  </View>
                  <View>
                    <Text style={[styles.rowTitle, { color: palette.ink }]}>Night sky theme</Text>
                    <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                      {profile.themeMode === 'dark' ? 'Dark mode active' : 'Daylight 60-30-10'}
                    </Text>
                  </View>
                </View>
                <SayloSwitch
                  value={profile.themeMode === 'dark'}
                  onToggle={() =>
                    void onUpdateProfile({
                      themeMode: profile.themeMode === 'dark' ? 'light' : 'dark',
                    })
                  }
                  palette={palette}
                  accessibilityLabel="Toggle Night sky theme"
                />
              </View>

              <View style={[styles.hairline, { backgroundColor: palette.borderSubtle }]} />

              {/* Sound Effects Toggle Switch */}
              <View style={styles.settingRow}>
                <View style={styles.rowIconWrap}>
                  <View style={[styles.rowIconBox, { backgroundColor: palette.primarySoft }]}>
                    <SoundToggleIcon
                      size={16}
                      color={palette.primaryInk}
                      muted={soundMuted}
                    />
                  </View>
                  <View>
                    <Text style={[styles.rowTitle, { color: palette.ink }]}>Sound effects</Text>
                    <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                      Tactile chimes & marimba tabs
                    </Text>
                  </View>
                </View>
                <SayloSwitch
                  value={!soundMuted}
                  onToggle={() => {
                    const nextMuted = !soundMuted;
                    setSoundMuted(nextMuted);
                    setSoundMutedState(nextMuted);
                    if (!nextMuted) playTapPop();
                  }}
                  palette={palette}
                  accessibilityLabel="Toggle tactile sound effects"
                />
              </View>

              <View style={[styles.hairline, { backgroundColor: palette.borderSubtle }]} />

              {/* Reading Size Segmented Row */}
              <View style={styles.settingRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: palette.ink }]}>Reading size</Text>
                  <Text style={[styles.rowSub, { color: palette.inkMuted }]}>
                    Comfortable text scale
                  </Text>
                </View>
                <View style={[styles.segmentControl, { backgroundColor: palette.surfaceAlt }]}>
                  {SCALE_OPTIONS.map((opt) => {
                    const active = profile.fontScale === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          playTapPop();
                          triggerHaptic('light');
                          void onUpdateProfile({ fontScale: opt.id });
                        }}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        style={[
                          styles.segItem,
                          active
                            ? [styles.segItemActive, { backgroundColor: palette.primary }]
                            : null,
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text
                          style={{
                            color: active ? palette.primaryText : palette.inkMuted,
                            fontSize: 12,
                            fontWeight: active ? '800' : '600',
                          }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* GROUP 4: DATA & PRIVACY */}
            <Text style={[styles.groupTitle, { color: palette.inkMuted }]}>ACCOUNT & STORAGE</Text>
            <View
              style={[
                styles.groupCard,
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
              ]}
            >
              <Pressable
                onPress={() => {
                  playTapPop();
                  onClose();
                  onRerunOnboarding();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.settingRow,
                  { opacity: pressed ? 0.78 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text style={[styles.rowTitle, { color: palette.ink }]}>Re-run About You setup</Text>
                <ChevronRightIcon size={15} color={palette.inkMuted} />
              </Pressable>

              <View style={[styles.hairline, { backgroundColor: palette.borderSubtle }]} />

              <View style={styles.settingRow}>
                <Text style={[styles.rowTitle, { color: palette.ink }]}>Subscription</Text>
                <View style={[styles.freePill, { backgroundColor: palette.primarySoft }]}>
                  <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '800' }}>
                    100% Free · Offline
                  </Text>
                </View>
              </View>

              <View style={[styles.hairline, { backgroundColor: palette.borderSubtle }]} />

              {!confirmReset ? (
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setConfirmReset(true);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.settingRow,
                    { opacity: pressed ? 0.72 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={[styles.rowTitle, { color: palette.danger }]}>
                    Reset local progress
                  </Text>
                  <ChevronRightIcon size={15} color={palette.danger} />
                </Pressable>
              ) : (
                <View style={styles.confirmBox}>
                  <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginBottom: 10 }}>
                    Clear all XP, streak, and lesson history on this device?
                  </Text>
                  <View style={styles.confirmBtns}>
                    <ActionButton
                      label="Cancel"
                      onPress={() => setConfirmReset(false)}
                      palette={palette}
                      variant="outline"
                      fontSize={13}
                      style={{ flex: 1, minHeight: 42, paddingVertical: 8 }}
                    />
                    <ActionButton
                      label="Confirm reset"
                      onPress={() => void onResetData()}
                      palette={palette}
                      variant="danger"
                      fontSize={13}
                      style={{ flex: 1.2, minHeight: 42, paddingVertical: 8 }}
                    />
                  </View>
                </View>
              )}
            </View>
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
    maxHeight: '90%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 18,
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
    paddingHorizontal: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  scrollBody: {
    paddingBottom: 12,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginTop: 14,
    marginBottom: 6,
    marginLeft: 6,
  },
  groupCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarPinkDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  editPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  editNameBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  nameInput: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.input,
    borderWidth: 1.25,
    paddingHorizontal: 12,
    fontSize: 14.5,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 54,
  },
  rowIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  valueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hairline: {
    height: 1,
    marginLeft: 14,
  },
  segmentControl: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 2,
  },
  segItem: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    minWidth: 42,
    alignItems: 'center',
  },
  segItemActive: {
    borderRadius: 9,
  },
  switchTrack: {
    width: 50,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2,
  },
  inlinePicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pickerChip: {
    width: '48.2%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 13,
    borderWidth: 1,
  },
  freePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  confirmBox: {
    padding: 14,
  },
  confirmBtns: {
    flexDirection: 'row',
    gap: 8,
  },
});
