import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import {
  BookSearchIcon,
  IslandIcon,
  LanternIcon,
  MicIcon,
  ProfileIcon,
} from '../../src/components/ui/SayloIcons';
import { isCardDue } from '../../src/engine/fsrs';
import { playTapPop } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette } from '../../src/theme/tokens';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_ROUTES: Record<
  string,
  '/(tabs)' | '/(tabs)/speak' | '/(tabs)/scenes' | '/(tabs)/vault' | '/(tabs)/profile'
> = {
  index: '/(tabs)',
  speak: '/(tabs)/speak',
  scenes: '/(tabs)/scenes',
  vault: '/(tabs)/vault',
  profile: '/(tabs)/profile',
};

function FloatingDock({ state, descriptors }: TabBarProps) {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const palette = getPalette(profile.themeMode);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return srsCards.filter((c) => isCardDue(c, now)).length;
  }, [srsCards]);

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
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.title === 'string' ? options.title : route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            if (!isFocused) {
              playTapPop();
              router.navigate(TAB_ROUTES[route.name] ?? '/(tabs)');
            }
          };

          const iconColor = isFocused ? palette.primaryInk : palette.inkMuted;

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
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
                {route.name === 'index' ? (
                  <IslandIcon size={19} color={iconColor} />
                ) : route.name === 'speak' ? (
                  <MicIcon size={19} color={iconColor} />
                ) : route.name === 'scenes' ? (
                  <LanternIcon size={19} color={iconColor} />
                ) : route.name === 'vault' ? (
                  <BookSearchIcon size={19} color={iconColor} />
                ) : (
                  <ProfileIcon size={19} color={iconColor} />
                )}
                {route.name === 'vault' && dueCount > 0 ? (
                  <View
                    style={[styles.dueDot, { backgroundColor: palette.accentPop }]}
                  />
                ) : null}
              </View>
              <Text
                style={{
                  color: iconColor,
                  fontSize: 11,
                  fontWeight: isFocused ? '700' : '600',
                  marginTop: 2,
                }}
              >
                {label}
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
      <Tabs.Screen name="index" options={{ title: 'Path' }} />
      <Tabs.Screen name="speak" options={{ title: 'Speak' }} />
      <Tabs.Screen name="scenes" options={{ title: 'Scenes' }} />
      <Tabs.Screen name="vault" options={{ title: 'Vault' }} />
      <Tabs.Screen name="profile" options={{ title: 'You' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    alignItems: 'center',
  },
  dockPill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 26,
    borderWidth: 1,
    padding: 5,
    gap: 4,
  },
  dockItem: {
    flex: 1,
    minHeight: 50,
    borderRadius: 20,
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
    shadowColor: '#0A2A4A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
});
