import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import { RADII, type SayloPalette } from '../../theme/tokens';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  palette: SayloPalette;
  fontSize?: number;
  variant?: 'primary' | 'sky' | 'secondary' | 'outline' | 'danger';
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function ActionButton({
  label,
  onPress,
  palette,
  fontSize = 15.5,
  variant = 'primary',
  disabled = false,
  icon,
  style,
  accessibilityLabel,
}: ActionButtonProps) {
  const bg =
    variant === 'primary'
      ? palette.primary
      : variant === 'sky'
      ? palette.primaryBright
      : variant === 'secondary'
      ? palette.primarySoft
      : variant === 'danger'
      ? palette.danger
      : palette.surface;

  const fg =
    variant === 'primary'
      ? palette.primaryText
      : variant === 'sky'
      ? '#082032'
      : variant === 'secondary'
      ? palette.primarySoftText
      : variant === 'danger'
      ? palette.dangerText
      : palette.ink;

  const borderColor = variant === 'outline' ? palette.borderSubtle : bg;

  const webFinishStyle =
    !disabled && Platform.OS === 'web'
      ? variant === 'primary'
        ? ({
            boxShadow:
              palette.mode === 'dark'
                ? '0 8px 22px rgba(125, 211, 252, 0.22)'
                : '0 8px 22px rgba(56, 189, 248, 0.28)',
            transition:
              'transform 150ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 150ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease',
          } as unknown as ViewStyle)
        : variant === 'sky'
        ? ({
            boxShadow: '0 8px 20px rgba(56, 189, 248, 0.24)',
            transition: 'transform 150ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease',
          } as unknown as ViewStyle)
        : ({
            transition: 'transform 150ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease',
          } as unknown as ViewStyle)
      : null;

  return (
    <Pressable
      onPress={() => {
        playTapPop();
        triggerHaptic('light');
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.buttonBase,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'outline' ? 1.25 : 0,
          borderBottomWidth: variant === 'primary' && !disabled ? 3 : variant === 'outline' ? 1.25 : 0,
          borderBottomColor: variant === 'primary' ? palette.primaryDeep : borderColor,
          opacity: disabled ? 0.44 : pressed ? 0.92 : 1,
          transform: [{ scale: pressed && !disabled ? 0.975 : 1 }],
        },
        webFinishStyle,
        Platform.OS === 'web'
          ? ({ cursor: disabled ? 'not-allowed' : 'pointer' } as ViewStyle)
          : null,
        style,
      ]}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text style={[styles.buttonText, { color: fg, fontSize }]}>{label}</Text>
    </Pressable>
  );
}

interface SelectChipProps {
  label: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  palette: SayloPalette;
  fontSize?: number;
  subFontSize?: number;
  style?: StyleProp<ViewStyle>;
}

export function SelectChip({
  label,
  subtitle,
  selected,
  onPress,
  palette,
  fontSize = 15,
  subFontSize = 13,
  style,
}: SelectChipProps) {
  return (
    <Pressable
      onPress={() => {
        playTapPop();
        triggerHaptic('light');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chipBase,
        {
          backgroundColor: selected ? palette.primarySoft : palette.surface,
          borderColor: selected ? palette.primaryBright : palette.borderSubtle,
          borderWidth: selected ? 1.5 : 1.25,
          borderBottomWidth: pressed ? 1.5 : selected ? 3 : 2.5,
          borderBottomColor: selected ? palette.primaryDeep : palette.borderSubtle,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.975 : 1 }],
        },
        Platform.OS === 'web'
          ? ({
              cursor: 'pointer',
              transition:
                'transform 120ms cubic-bezier(0.23, 1, 0.32, 1), border-color 140ms ease, background-color 140ms ease',
              boxShadow: selected
                ? '0 6px 18px rgba(56, 189, 248, 0.16)'
                : '0 2px 8px rgba(14, 116, 178, 0.04)',
            } as unknown as ViewStyle)
          : null,
        style,
      ]}
    >
      <View style={styles.chipTextRow}>
        <Text
          style={{
            color: selected ? palette.primarySoftText : palette.ink,
            fontSize,
            fontWeight: selected ? '700' : '600',
            flex: 1,
          }}
        >
          {label}
        </Text>
        <View
          style={[
            styles.radioDot,
            {
              borderColor: selected ? palette.primaryInk : palette.borderControl,
              backgroundColor: selected ? palette.primaryInk : 'transparent',
            },
          ]}
        />
      </View>
      {subtitle ? (
        <Text
          style={{
            color: selected ? palette.primarySoftText : palette.inkMuted,
            fontSize: subFontSize,
            marginTop: 3,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}

interface StatusPillProps {
  label: string;
  bg: string;
  fg: string;
  fontSize?: number;
}

export function StatusPill({ label, bg, fg, fontSize = 12 }: StatusPillProps) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={{ color: fg, fontSize, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: RADII.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    marginRight: 8,
  },
  buttonText: {
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  chipBase: {
    minHeight: 50,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: RADII.input,
    justifyContent: 'center',
  },
  chipTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  radioDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.chip,
    alignSelf: 'flex-start',
  },
});
