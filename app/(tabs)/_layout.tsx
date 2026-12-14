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
 * Clean Architectural Bottom Bar — ZERO pink pills, ZERO pink orb.
 * Features an elastic sliding Sky-Blue indicator bar, spring icon lift & tilt,
 * soft Sky-Blue ripple burst, and harmonic C-E-G marimba chords on every click.
 */
function CleanMorphBar({ state }: TabBarProps) {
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

  const [barWidth, setBarWidth] = useState(340);
  const slotWidth = Math.max(88, barWidth / VISIBLE_TABS.length);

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
      bounciness: 10,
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
    rippleOpacities[idx].setValue(0.45);

    Animated.parallel([
      // Crisp Sky-Blue ripple burst (zero pink)
      Animated.timing(rippleScales[idx], {
        toValue: 1.7,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacities[idx], {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      // Tactile icon spring lift + playful micro-tilt
      Animated.sequence([
        Animated.parallel([
          Animated.spring(iconScales[idx], {
            toValue: 1.2,
            speed: 40,
            bounciness: 14,
            useNativeDriver: true,
          }),
          Animated.timing(iconLifts[idx], {
            toValue: -4,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(iconTilts[idx], {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.spring(iconScales[idx], {
            toValue: 1,
            speed: 22,
            bounciness: 10,
            useNativeDriver: true,
          }),
          Animated.spring(iconLifts[idx], {
            toValue: 0,
            speed: 22,
            bounciness: 10,
            useNativeDriver: true,
          }),
          Animated.spring(iconTilts[idx], {
            toValue: 0,
            speed: 22,
            bounciness: 10,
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
          styles.barSurface,
          {
            backgroundColor:
              palette.mode === 'dark'
                ? 'rgba(11, 20, 34, 0.94)'
                : 'rgba(255, 255, 255, 0.94)',
            borderTopColor: palette.borderSubtle,
          },
          Platform.OS === 'web'
            ? ({
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow:
                  palette.mode === 'dark'
                    ? '0 -6px 24px rgba(0, 0, 0, 0.32)'
                    : '0 -6px 24px rgba(56, 189, 248, 0.08)',
              } as unknown as ViewStyle)
            : styles.nativeShadow,
        ]}
      >
        {/* Elastic Sliding Sky-Blue Top Indicator Bar */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingIndicatorWrap,
            {
              width: slotWidth,
              transform: [{ translateX: slideX }],
            },
          ]}
        >
          <View
            style={[
              styles.slidingIndicatorLine,
              { backgroundColor: palette.primaryBright },
            ]}
          />
        </Animated.View>

        {VISIBLE_TABS.map((tab, idx) => {
          const isFocused = normalizedActive === tab.name;
          const color = isFocused ? palette.primaryInk : palette.inkMuted;
          const rotateStr = iconTilts[idx].interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', '-8deg'],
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
                { opacity: pressed ? 0.78 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              {/* Soft Sky-Blue Ripple Ring on Click */}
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
                  <IslandIcon size={20} color={color} />
                ) : tab.name === 'practice' ? (
                  <MicIcon size={20} color={color} />
                ) : (
                  <ProfileIcon size={20} color={color} />
                )}
                {tab.name === 'practice' && dueCount > 0 ? (
                  <View style={[styles.skyDueDot, { backgroundColor: palette.primaryBright }]} />
                ) : null}
              </Animated.View>

              <Text
                style={{
                  color,
                  fontSize: 11.5,
                  fontWeight: isFocused ? '800' : '600',
                  marginTop: 3,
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
      tabBar={(props) => <CleanMorphBar {...props} />}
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
    left: 0,
    right: 0,
    bottom: 0,
  },
  barSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingTop: 6,
    position: 'relative',
  },
  slidingIndicatorWrap: {
    position: 'absolute',
    top: -1,
    left: 0,
    alignItems: 'center',
  },
  slidingIndicatorLine: {
    width: 34,
    height: 3,
    borderRadius: 2,
  },
  tabBtn: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  skyRipple: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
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
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
});
