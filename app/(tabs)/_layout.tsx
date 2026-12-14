import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import {
  IslandIcon,
  MicIcon,
  ProfileIcon,
} from '../../src/components/ui/SayloIcons';
import { isCardDue } from '../../src/engine/fsrs';
import { triggerHaptic } from '../../src/services/haptics';
import { playTabChord } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette } from '../../src/theme/tokens';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const VISIBLE_TABS = [
  { name: 'index', label: 'Learn', route: '/(tabs)' as const },
  { name: 'practice', label: 'Practice', route: '/(tabs)/practice' as const },
  { name: 'profile', label: 'You', route: '/(tabs)/profile' as const },
];

/**
 * 2026 Floating Liquid-Glass Dock — ZERO pink pills, ZERO pink orb.
 * Translucent frosted capsule with elastic sliding Pastel Sky-Blue pill,
 * spring icon lift & tilt, soft Sky-Blue ripple, and harmonic C-E-G marimba chords.
 */
function FloatingGlassDock({ state }: TabBarProps) {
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

  const activeIndex = Math.max(
    0,
    VISIBLE_TABS.findIndex((t) => t.name === normalizedActive)
  );

  const [barWidth, setBarWidth] = useState(336);
  const innerWidth = Math.max(240, barWidth - 12);
  const slotWidth = innerWidth / VISIBLE_TABS.length;

  const slideX = useRef(new Animated.Value(activeIndex * slotWidth)).current;
  const iconScales = useRef(VISIBLE_TABS.map(() => new Animated.Value(1))).current;
  const iconLifts = useRef(VISIBLE_TABS.map(() => new Animated.Value(0))).current;
  const iconTilts = useRef(VISIBLE_TABS.map(() => new Animated.Value(0))).current;
  const rippleScales = useRef(VISIBLE_TABS.map(() => new Animated.Value(0.35))).current;
  const rippleOpacities = useRef(VISIBLE_TABS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.spring(slideX, {
      toValue: activeIndex * slotWidth,
      speed: 24,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, slotWidth, slideX]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - barWidth) > 1) {
      setBarWidth(w);
    }
  };

  const triggerClickChoreography = (idx: number) => {
    rippleScales[idx].setValue(0.35);
    rippleOpacities[idx].setValue(0.42);

    Animated.parallel([
      Animated.timing(rippleScales[idx], {
        toValue: 1.65,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacities[idx], {
        toValue: 0,
        duration: 340,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.parallel([
          Animated.spring(iconScales[idx], {
            toValue: 1.18,
            speed: 40,
            bounciness: 12,
            useNativeDriver: true,
          }),
          Animated.timing(iconLifts[idx], {
            toValue: -3,
            duration: 95,
            useNativeDriver: true,
          }),
          Animated.timing(iconTilts[idx], {
            toValue: 1,
            duration: 95,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.spring(iconScales[idx], {
            toValue: 1,
            speed: 24,
            bounciness: 8,
            useNativeDriver: true,
          }),
          Animated.spring(iconLifts[idx], {
            toValue: 0,
            speed: 24,
            bounciness: 8,
            useNativeDriver: true,
          }),
          Animated.spring(iconTilts[idx], {
            toValue: 0,
            speed: 24,
            bounciness: 8,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  };

  return (
    <View pointerEvents="box-none" style={styles.barOuter}>
      <View
        onLayout={handleLayout}
        style={[
          styles.dockCapsule,
          {
            backgroundColor:
              palette.mode === 'dark'
                ? 'rgba(13, 25, 44, 0.88)'
                : 'rgba(255, 255, 255, 0.88)',
            borderColor:
              palette.mode === 'dark'
                ? 'rgba(125, 211, 252, 0.16)'
                : 'rgba(154, 217, 250, 0.55)',
          },
          Platform.OS === 'web'
            ? ({
                backdropFilter: 'blur(24px) saturate(180%)',
                WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                boxShadow:
                  palette.mode === 'dark'
                    ? '0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
                    : '0 12px 32px rgba(14, 116, 178, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
              } as unknown as ViewStyle)
            : styles.nativeShadow,
        ]}
      >
        {/* Elastic Sliding Pastel Sky-Blue Capsule (Zero Pink) */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingPillWrap,
            {
              width: slotWidth,
              transform: [{ translateX: slideX }],
            },
          ]}
        >
          <View
            style={[
              styles.slidingPillBg,
              {
                backgroundColor: palette.primarySoft,
              },
            ]}
          />
        </Animated.View>

        {VISIBLE_TABS.map((tab, idx) => {
          const isFocused = normalizedActive === tab.name;
          const color = isFocused ? palette.primaryInk : palette.inkMuted;
          const rotateStr = iconTilts[idx].interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', '-7deg'],
          });

          return (
            <Pressable
              key={tab.name}
              onPress={() => {
                playTabChord(idx);
                triggerHaptic('light');
                triggerClickChoreography(idx);
                if (!isFocused) {
                  router.navigate(tab.route);
                }
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={tab.label}
              style={({ pressed }) => [
                styles.tabBtn,
                { opacity: pressed ? 0.8 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.skyRipple,
                  {
                    borderColor: palette.primaryBright,
                    opacity: rippleOpacities[idx],
                    transform: [{ scale: rippleScales[idx] }],
                  },
                ]}
              />

              <Animated.View
                style={[
                  styles.iconWrap,
                  {
                    transform: [
                      { translateY: iconLifts[idx] },
                      { scale: iconScales[idx] },
                      { rotate: rotateStr },
                    ],
                  },
                ]}
              >
                {tab.name === 'index' ? (
                  <IslandIcon size={19} color={color} />
                ) : tab.name === 'practice' ? (
                  <MicIcon size={19} color={color} />
                ) : (
                  <ProfileIcon size={19} color={color} />
                )}
                {tab.name === 'practice' && dueCount > 0 ? (
                  <View style={[styles.skyDueDot, { backgroundColor: palette.primaryBright }]} />
                ) : null}
              </Animated.View>

              <Text
                style={{
                  color,
                  fontSize: 11,
                  fontWeight: isFocused ? '800' : '600',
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
      tabBar={(props) => <FloatingGlassDock {...props} />}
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
  barOuter: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 20 : 12,
  },
  dockCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    padding: 6,
    position: 'relative',
  },
  slidingPillWrap: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 6,
    paddingHorizontal: 2,
  },
  slidingPillBg: {
    flex: 1,
    borderRadius: 22,
  },
  tabBtn: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 1,
  },
  skyRipple: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
  },
  iconWrap: {
    position: 'relative',
  },
  skyDueDot: {
    position: 'absolute',
    top: -2,
    right: -5,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  nativeShadow: {
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 10,
  },
});
