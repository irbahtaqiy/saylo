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
import type { ChatCoachSummary } from '../../data/phonemeCoach';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon, CloseIcon, SparkStarIcon } from '../ui/SayloIcons';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';

interface ChatCoachReportModalProps {
  visible: boolean;
  onClose: () => void;
  summary: ChatCoachSummary;
  palette: SayloPalette;
}

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

/**
 * Speak / Enverson AI-Inspired Post-Conversation Autopsy Sheet.
 * Reviews fluency score, words spoken, and natural phrasing upgrades with 1-tap audio.
 */
export function ChatCoachReportModal({
  visible,
  onClose,
  summary,
  palette,
}: ChatCoachReportModalProps) {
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
            { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.borderControl }]} />

          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <SparkStarIcon size={17} color={palette.accentPop} />
              <Text
                style={{
                  color: palette.ink,
                  fontSize: 19,
                  fontWeight: '800',
                  fontFamily: DISPLAY_FONT,
                }}
              >
                Coach Report
              </Text>
            </View>

            <Pressable
              onPress={() => {
                playTapPop();
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel="Close coach report"
              style={[styles.closeBtn, { backgroundColor: palette.surfaceAlt }]}
            >
              <CloseIcon size={17} color={palette.ink} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* 3-Metric Fluency Header */}
            <View style={styles.statRow}>
              <View style={[styles.statBox, { backgroundColor: palette.primarySoft }]}>
                <Text style={[styles.statNum, { color: palette.primarySoftText }]}>
                  {summary.fluencyScore}%
                </Text>
                <Text style={[styles.statLbl, { color: palette.primarySoftText }]}>Fluency</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: palette.surfaceAlt }]}>
                <Text style={[styles.statNum, { color: palette.ink }]}>
                  {summary.wordsSpoken}
                </Text>
                <Text style={[styles.statLbl, { color: palette.inkMuted }]}>Words</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: palette.accentSoft }]}>
                <Text style={[styles.statNum, { color: palette.accentPop }]}>
                  {summary.naturalHits}/{summary.turnsSpoken}
                </Text>
                <Text style={[styles.statLbl, { color: palette.accentSoftText }]}>Natural</Text>
              </View>
            </View>

            <View style={[styles.takeawayBox, { backgroundColor: palette.surfaceAlt }]}>
              <Text style={{ color: palette.ink, fontSize: 13.5, lineHeight: 20, fontWeight: '600' }}>
                {summary.coachTakeaway}
              </Text>
            </View>

            {summary.upgrades.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
                  Natural Phrasing Upgrades
                </Text>
                {summary.upgrades.map((u, i) => (
                  <View
                    key={`${u.original}-${i}`}
                    style={[
                      styles.upgradeCard,
                      { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
                    ]}
                  >
                    <Text style={{ color: palette.inkMuted, fontSize: 12 }}>
                      You said: “{u.original}”
                    </Text>
                    <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800', marginTop: 4 }}>
                      Natural: “{u.natural}”
                    </Text>
                    {u.note ? (
                      <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 3 }}>
                        {u.note}
                      </Text>
                    ) : null}
                    <Pressable
                      onPress={() => {
                        playTapPop();
                        void speakEnglish(u.natural);
                      }}
                      style={[
                        styles.hearBtn,
                        { backgroundColor: palette.primarySoft },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <AudioWaveIcon size={13} color={palette.primaryInk} />
                      <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
                        Hear native rhythm
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>

          <View style={{ paddingTop: 10 }}>
            <ActionButton
              label="Continue chatting"
              onPress={onClose}
              palette={palette}
              variant="primary"
            />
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
    maxHeight: '84%',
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
  header: {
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
    gap: 12,
    paddingBottom: 6,
  },
  statRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 19,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 2,
  },
  takeawayBox: {
    borderRadius: 16,
    padding: 13,
  },
  upgradeCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
  },
  hearBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 8,
  },
});
