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
import { RADII, type SayloPalette } from '../../theme/tokens';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  palette: SayloPalette;
  fontSize?: number;
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'danger';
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
      : variant === 'accent'
      ? palette.accent
      : variant === 'secondary'
      ? palette.primarySoft
      : variant === 'danger'
      ? palette.danger
      : palette.surface;

  const fg =
    variant === 'primary'
      ? palette.primaryText
      : variant === 'accent'
      ? palette.accentText
      : variant === 'secondary'
      ? palette.primarySoftText
      : variant === 'danger'
      ? palette.dangerText
      : palette.ink;

  const borderColor =
    variant === 'outline'
      ? palette.borderSubtle
      : bg;

  const shadowStyle =
    !disabled && Platform.OS === 'web' && (variant === 'primary' || variant === 'accent')
      ? ({
          boxShadow:
            variant === 'accent'
              ? '0 10px 26px rgba(216, 20, 112, 0.28)'
              : palette.mode === 'dark'
              ? '0 8px 20px rgba(92, 200, 255, 0.22)'
              : '0 8px 22px rgba(2, 119, 189, 0.18)',
        } as unknown as ViewStyle)
      : null;

  return (
    <Pressable
      onPress={onPress}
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
          opacity: disabled ? 0.45 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
        shadowStyle,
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
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chipBase,
        {
          backgroundColor: selected ? palette.primarySoft : palette.surface,
          borderColor: selected ? palette.primaryBright : 'transparent',
          borderWidth: 2,
          opacity: pressed ? 0.88 : 1,
        },
        Platform.OS === 'web'
          ? ({
              cursor: 'pointer',
              boxShadow:
                palette.mode === 'dark'
                  ? '0 4px 12px rgba(0,0,0,0.22)'
                  : '0 4px 14px rgba(15, 76, 129, 0.05)',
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
              borderColor: selected ? palette.primary : palette.borderControl,
              backgroundColor: selected ? palette.primary : 'transparent',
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
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 13,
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
