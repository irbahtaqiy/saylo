import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import {
  BookSearchIcon,
  IslandIcon,
  ProfileIcon,
} from '../../src/components/ui/SayloIcons';
import { isCardDue } from '../../src/engine/fsrs';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette } from '../../src/theme/tokens';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_ROUTES: Record<string, '/(tabs)' | '/(tabs)/vault' | '/(tabs)/profile'> = {
  index: '/(tabs)',
  vault: '/(tabs)/vault',
  profile: '/(tabs)/profile',
};

function MinimalFloatingDock({ state, descriptors }: TabBarProps) {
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
            backgroundColor: palette.surface,
            borderColor: palette.borderSubtle,
          },
          Platform.OS === 'web'
            ? ({
                boxShadow:
                  palette.mode === 'dark'
                    ? '0 14px 36px rgba(0, 0, 0, 0.45)'
                    : '0 14px 36px rgba(10, 42, 74, 0.11)',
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
                  <IslandIcon size={20} color={iconColor} />
                ) : route.name === 'vault' ? (
                  <BookSearchIcon size={20} color={iconColor} />
                ) : (
                  <ProfileIcon size={20} color={iconColor} />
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
                  fontSize: 11.5,
                  fontWeight: isFocused ? '700' : '600',
                  marginLeft: 6,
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
      tabBar={(props) => <MinimalFloatingDock {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: 'Stage' }} />
      <Tabs.Screen name="vault" options={{ title: 'Vault' }} />
      <Tabs.Screen name="profile" options={{ title: 'You' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 16,
    alignItems: 'center',
  },
  dockPill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    padding: 6,
    gap: 4,
  },
  dockItem: {
    flex: 1,
    minHeight: 46,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  iconBox: {
    position: 'relative',
  },
  dueDot: {
    position: 'absolute',
    top: -3,
    right: -4,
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
