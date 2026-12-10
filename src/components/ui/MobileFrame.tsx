import React from 'react';
import {
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import type { SayloPalette } from '../../theme/tokens';

interface MobileFrameProps {
  palette: SayloPalette;
  children: React.ReactNode;
}

// Presents a crisp mobile-proportioned canvas on desktop browsers while staying edge-to-edge on phones.
export function MobileFrame({ palette, children }: MobileFrameProps) {
  const { width } = useWindowDimensions();
  const isWideWeb = Platform.OS === 'web' && width >= 540;

  if (!isWideWeb) {
    return (
      <View style={[styles.mobileFull, { backgroundColor: palette.canvas }]}>
        {children}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.desktopBackdrop,
        {
          backgroundColor:
            palette.mode === 'dark' ? '#050B12' : '#E5F3FF',
        },
      ]}
    >
      <View
        style={[
          styles.phoneCanvas,
          {
            backgroundColor: palette.canvas,
            borderColor:
              palette.mode === 'dark'
                ? 'rgba(125, 211, 252, 0.14)'
                : 'rgba(14, 116, 178, 0.10)',
          },
          Platform.OS === 'web'
            ? ({
                boxShadow:
                  palette.mode === 'dark'
                    ? '0 28px 70px rgba(0, 0, 0, 0.55)'
                    : '0 24px 64px rgba(15, 76, 129, 0.12)',
              } as unknown as ViewStyle)
            : null,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mobileFull: {
    flex: 1,
    width: '100%',
  },
  desktopBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  phoneCanvas: {
    flex: 1,
    width: '100%',
    maxWidth: 428,
    maxHeight: 880,
    borderRadius: 34,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
