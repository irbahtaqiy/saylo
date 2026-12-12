import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import {
  IslandIcon,
  MicIcon,
  ProfileIcon,
} from '../../src/components/ui/SayloIcons';
import { isCardDue } from '../../src/engine/fsrs';
import { playTapPop } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette } from '../../src/theme/tokens';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const VISIBLE_TABS = [
  { name: 'index', label: 'Learn', route: '/(tabs)' as const },
  { name: 'practice', label: 'Practice', route: '/(tabs)/practice' as const },
  { name: 'profile', label: 'You', route: '/(tabs)/profile' as const },
];

function FloatingDock({ state }: TabBarProps) {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const palette = getPalette(profile.themeMode);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return srsCards.filter((c) => isCardDue(c, now)).length;
  }, [srsCards]);

  const activeRouteName = state.routes[state.index]?.name ?? 'index';
  const normalizedActive =
    activeRouteName === 'speak' || activeRouteName === 'scenes' || activeRouteName === 'vault'
      ? 'practice'
      : activeRouteName;

  return (
    <View pointerEvents="box-none" style={styles.dockOuter}>
      <View
        style={[
          styles.dockPill,
          {
            backgroundColor: palette.surfaceGlass,
            borderColor: palette.borderSubtle,
          },
          Platform.OS === 'web'
            ? ({
                backdropFilter: 'blur(18px)',
                WebkitBackdropFilter: 'blur(18px)',
                boxShadow:
                  palette.mode === 'dark'
                    ? '0 14px 36px rgba(0, 0, 0, 0.45)'
                    : '0 14px 34px rgba(2, 119, 189, 0.12)',
              } as unknown as ViewStyle)
            : styles.nativeShadow,
        ]}
      >
        {VISIBLE_TABS.map((tab) => {
          const isFocused = normalizedActive === tab.name;
          const iconColor = isFocused ? palette.primaryInk : palette.inkMuted;

          return (
            <Pressable
              key={tab.name}
              onPress={() => {
                if (!isFocused) {
                  playTapPop();
                  router.navigate(tab.route);
                }
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={tab.label}
              style={({ pressed }) => [
                styles.dockItem,
                {
                  backgroundColor: isFocused ? palette.primarySoft : 'transparent',
                  opacity: pressed ? 0.8 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <View style={styles.iconBox}>
                {tab.name === 'index' ? (
                  <IslandIcon size={20} color={iconColor} />
                ) : tab.name === 'practice' ? (
                  <MicIcon size={20} color={iconColor} />
                ) : (
                  <ProfileIcon size={20} color={iconColor} />
                )}
                {tab.name === 'practice' && dueCount > 0 ? (
                  <View style={[styles.dueDot, { backgroundColor: palette.accentPop }]} />
                ) : null}
              </View>
              <Text
                style={{
                  color: iconColor,
                  fontSize: 11.5,
                  fontWeight: isFocused ? '700' : '600',
                  marginTop: 2,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingDock {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: 'Learn' }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice' }} />
      <Tabs.Screen name="profile" options={{ title: 'You' }} />
      <Tabs.Screen name="speak" options={{ href: null }} />
      <Tabs.Screen name="scenes" options={{ href: null }} />
      <Tabs.Screen name="vault" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 14,
    alignItems: 'center',
  },
  dockPill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    padding: 5,
    gap: 4,
  },
  dockItem: {
    flex: 1,
    minHeight: 50,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  iconBox: {
    position: 'relative',
  },
  dueDot: {
    position: 'absolute',
    top: -2,
    right: -5,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  nativeShadow: {
    shadowColor: '#0277BD',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
});
