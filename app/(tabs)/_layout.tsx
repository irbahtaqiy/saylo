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
  LanternIcon,
  MicIcon,
  ProfileIcon,
} from '../../src/components/ui/SayloIcons';
import { isCardDue } from '../../src/engine/fsrs';
import { triggerHaptic } from '../../src/services/haptics';
import { playOrbSparkle, playTabChord } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette } from '../../src/theme/tokens';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const VISIBLE_TABS = [
  { name: 'index', label: 'Path', route: '/(tabs)' as const },
  { name: 'practice', label: 'Lab', route: '/(tabs)/practice' as const },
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

  const activeIndex = Math.max(
    0,
    VISIBLE_TABS.findIndex((t) => t.name === normalizedActive)
  );

  // Measure capsule inner width so the elastic spring pill slides cleanly on any screen width
  const [capsuleWidth, setCapsuleWidth] = useState(246);
  const slotWidth = Math.max(68, (capsuleWidth - 10) / VISIBLE_TABS.length);

  const slideX = useRef(new Animated.Value(activeIndex * slotWidth)).current;
  const iconScales = useRef(VISIBLE_TABS.map(() => new Animated.Value(1))).current;
  const iconTilts = useRef(VISIBLE_TABS.map(() => new Animated.Value(0))).current;
  const rippleScales = useRef(VISIBLE_TABS.map(() => new Animated.Value(0.4))).current;
  const rippleOpacities = useRef(VISIBLE_TABS.map(() => new Animated.Value(0))).current;

  const orbScale = useRef(new Animated.Value(1)).current;
  const orbPulse = useRef(new Animated.Value(0.6)).current;
  const orbPulseOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(slideX, {
      toValue: activeIndex * slotWidth,
      speed: 22,
      bounciness: 11,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, slotWidth, slideX]);

  const handleCapsuleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - capsuleWidth) > 1) {
      setCapsuleWidth(w);
    }
  };

  const triggerTabChoreography = (idx: number) => {
    rippleScales[idx].setValue(0.45);
    rippleOpacities[idx].setValue(0.55);

    Animated.parallel([
      // Luminous Hot-Pink bloom ripple out of the clicked tab
      Animated.timing(rippleScales[idx], {
        toValue: 1.85,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacities[idx], {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      // Playful spring icon pop + tilt
      Animated.sequence([
        Animated.parallel([
          Animated.spring(iconScales[idx], {
            toValue: 1.24,
            speed: 38,
            bounciness: 14,
            useNativeDriver: true,
          }),
          Animated.timing(iconTilts[idx], {
            toValue: 1,
            duration: 110,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.spring(iconScales[idx], {
            toValue: 1,
            speed: 24,
            bounciness: 10,
            useNativeDriver: true,
          }),
          Animated.spring(iconTilts[idx], {
            toValue: 0,
            speed: 24,
            bounciness: 10,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  };

  const handleQuickSpeakOrb = () => {
    playOrbSparkle();
    triggerHaptic('medium');
    orbPulse.setValue(0.75);
    orbPulseOpacity.setValue(0.65);

    Animated.parallel([
      Animated.timing(orbPulse, {
        toValue: 1.8,
        duration: 440,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(orbPulseOpacity, {
        toValue: 0,
        duration: 440,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(orbScale, {
          toValue: 0.88,
          duration: 75,
          useNativeDriver: true,
        }),
        Animated.spring(orbScale, {
          toValue: 1,
          speed: 26,
          bounciness: 14,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    router.navigate('/(tabs)/practice');
  };

  return (
    <View pointerEvents="box-none" style={styles.dockOuter}>
      <View style={styles.splitRow}>
        {/* Frosted Morphing Navigation Capsule */}
        <View
          onLayout={handleCapsuleLayout}
          style={[
            styles.dockCapsule,
            {
              backgroundColor:
                palette.mode === 'dark'
                  ? 'rgba(15, 28, 46, 0.90)'
                  : 'rgba(255, 255, 255, 0.92)',
              borderColor:
                palette.mode === 'dark'
                  ? 'rgba(255, 46, 147, 0.22)'
                  : 'rgba(255, 46, 147, 0.16)',
            },
            Platform.OS === 'web'
              ? ({
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow:
                    palette.mode === 'dark'
                      ? '0 14px 36px rgba(0, 0, 0, 0.5), 0 0 24px rgba(255, 46, 147, 0.14)'
                      : '0 14px 34px rgba(15, 23, 42, 0.08), 0 6px 22px rgba(255, 46, 147, 0.12)',
                } as unknown as ViewStyle)
              : styles.nativeShadow,
          ]}
        >
          {/* Elastic Spring-Sliding Indicator Pill */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slidingPill,
              {
                width: slotWidth,
                backgroundColor:
                  palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.16)' : '#F0F9FF',
                borderColor:
                  palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.3)' : '#BAE6FD',
                transform: [{ translateX: slideX }],
              },
            ]}
          />

          {VISIBLE_TABS.map((tab, idx) => {
            const isFocused = normalizedActive === tab.name;
            const iconColor = isFocused ? palette.primaryInk : palette.inkMuted;
            const rotateStr = iconTilts[idx].interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '-9deg'],
            });

            return (
              <Pressable
                key={tab.name}
                onPress={() => {
                  playTabChord(idx);
                  triggerHaptic('light');
                  triggerTabChoreography(idx);
                  if (!isFocused) {
                    router.navigate(tab.route);
                  }
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={tab.label}
                style={({ pressed }) => [
                  styles.dockItem,
                  { opacity: pressed ? 0.88 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                {/* Luminous Hot-Pink Tap Ripple */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.tabRipple,
                    {
                      borderColor: palette.accentPop,
                      opacity: rippleOpacities[idx],
                      transform: [{ scale: rippleScales[idx] }],
                    },
                  ]}
                />

                <Animated.View
                  style={[
                    styles.iconBox,
                    {
                      transform: [
                        { scale: iconScales[idx] },
                        { rotate: rotateStr },
                      ],
                    },
                  ]}
                >
                  {tab.name === 'index' ? (
                    <IslandIcon size={19} color={iconColor} />
                  ) : tab.name === 'practice' ? (
                    <LanternIcon size={19} color={iconColor} />
                  ) : (
                    <ProfileIcon size={19} color={iconColor} />
                  )}
                  {tab.name === 'practice' && dueCount > 0 ? (
                    <View style={[styles.dueDot, { backgroundColor: palette.accentPop }]} />
                  ) : null}
                </Animated.View>

                <Text
                  style={{
                    color: iconColor,
                    fontSize: 11.5,
                    fontWeight: isFocused ? '800' : '600',
                    marginTop: 2,
                  }}
                >
                  {tab.label}
                </Text>

                {/* Sharp glowing Hot-Pink active spark bar */}
                <View
                  style={[
                    styles.activePinkSpark,
                    {
                      backgroundColor: isFocused ? palette.accentPop : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {/* Detached Glowing Hot-Pink Quick-Speak Orb (Unique Split Dock Action) */}
        <View style={styles.orbWrap}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.orbPulseRing,
              {
                borderColor: palette.accentPop,
                opacity: orbPulseOpacity,
                transform: [{ scale: orbPulse }],
              },
            ]}
          />
          <Animated.View style={{ transform: [{ scale: orbScale }] }}>
            <Pressable
              onPress={handleQuickSpeakOrb}
              accessibilityRole="button"
              accessibilityLabel="Quick jump to Voice Lab speaking practice"
              style={({ pressed }) => [
                styles.speakOrb,
                {
                  backgroundColor: palette.accentPop,
                  opacity: pressed ? 0.9 : 1,
                },
                Platform.OS === 'web'
                  ? ({
                      cursor: 'pointer',
                      boxShadow: '0 10px 26px rgba(255, 46, 147, 0.44)',
                    } as unknown as ViewStyle)
                  : styles.orbNativeShadow,
              ]}
            >
              <MicIcon size={21} color="#FFFFFF" />
            </Pressable>
          </Animated.View>
        </View>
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
      <Tabs.Screen name="practice" options={{ title: 'Lab' }} />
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
    left: 18,
    right: 18,
    bottom: 14,
    alignItems: 'center',
  },
  splitRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dockCapsule: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    borderWidth: 1,
    padding: 5,
    position: 'relative',
    overflow: 'hidden',
  },
  slidingPill: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: 24,
    borderWidth: 1,
  },
  dockItem: {
    flex: 1,
    minHeight: 52,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    position: 'relative',
  },
  tabRipple: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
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
    borderRadius: 4,
  },
  activePinkSpark: {
    width: 14,
    height: 3,
    borderRadius: 2,
    marginTop: 3,
  },
  orbWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  orbPulseRing: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2.5,
  },
  speakOrb: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nativeShadow: {
    shadowColor: '#FF2E93',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 10,
  },
  orbNativeShadow: {
    shadowColor: '#FF2E93',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.42,
    shadowRadius: 16,
    elevation: 12,
  },
});
