import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileFrame } from '../src/components/ui/MobileFrame';
import { ActionButton } from '../src/components/ui/Primitives';
import { useSayloStore } from '../src/store/useSayloStore';
import { getPalette } from '../src/theme/tokens';

export default function RootLayout() {
  const hydrated = useSayloStore((s) => s.hydrated);
  const loadError = useSayloStore((s) => s.loadError);
  const profile = useSayloStore((s) => s.profile);
  const hydrate = useSayloStore((s) => s.hydrate);
  const router = useRouter();
  const segments = useSegments();

  const palette = getPalette(profile.themeMode);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = 'Saylo. | Free Offline English Mastery';

    if (!document.getElementById('saylo-font-link')) {
      const link = document.createElement('link');
      link.id = 'saylo-font-link';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }

    const existing = document.getElementById('saylo-a11y-focus');
    const styleEl = existing ?? document.createElement('style');
    styleEl.id = 'saylo-a11y-focus';
    styleEl.textContent = `
      :root {
        --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
        --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
      }
      html, body, #root {
        height: 100%;
        background: ${palette.mode === 'dark' ? '#040A12' : '#EBF4FC'};
        margin: 0;
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      * { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
      ::selection { background: ${palette.accentSoft}; color: ${palette.accentSoftText}; }
      input, textarea { caret-color: ${palette.accentPop}; }
      :focus-visible { outline: 2px solid ${palette.primaryInk}; outline-offset: 2px; border-radius: 10px; }
      @keyframes sloFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-7px); }
      }
      @keyframes sloWave {
        0% { transform: scaleY(0.28); }
        100% { transform: scaleY(1); }
      }
      @keyframes sloReveal {
        from { opacity: 0.01; transform: translateY(6px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes sloDriftA {
        0%, 100% { transform: translate3d(0px, 0px, 0) scale(1); }
        50% { transform: translate3d(10px, -14px, 0) scale(1.06); }
      }
      @keyframes sloDriftB {
        0%, 100% { transform: translate3d(0px, 0px, 0) scale(1); }
        50% { transform: translate3d(-12px, 12px, 0) scale(0.95); }
      }
      @keyframes sloBreathAura {
        0%, 100% { opacity: 0.85; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.04); }
      }
      @media (prefers-reduced-motion: reduce) {
        * { animation: none !important; transition-duration: 0.01ms !important; }
      }
    `;
    if (!existing) document.head.appendChild(styleEl);
  }, [palette.mode, palette.primaryInk, palette.accentPop, palette.accentSoft, palette.accentSoftText]);

  useEffect(() => {
    if (!hydrated) return;
    const currentRoot = segments[0];
    if (!profile.onboardingCompleted && currentRoot !== 'onboarding') {
      router.replace('/onboarding');
    } else if (profile.onboardingCompleted && !currentRoot) {
      router.replace('/(tabs)');
    }
  }, [hydrated, profile.onboardingCompleted, segments, router]);

  if (loadError) {
    return (
      <SafeAreaProvider>
        <MobileFrame palette={palette}>
          <View style={[styles.center, { backgroundColor: palette.canvas }]}>
            <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '700' }}>
              Could not open offline storage
            </Text>
            <Text
              style={{
                color: palette.inkMuted,
                fontSize: 15,
                marginTop: 8,
                marginBottom: 18,
                textAlign: 'center',
              }}
            >
              {loadError}
            </Text>
            <ActionButton label="Try again" onPress={() => void hydrate()} palette={palette} />
          </View>
        </MobileFrame>
      </SafeAreaProvider>
    );
  }

  if (!hydrated) {
    return (
      <SafeAreaProvider>
        <MobileFrame palette={palette}>
          <View style={[styles.center, { backgroundColor: palette.canvas }]}>
            <ActivityIndicator size="large" color={palette.primaryInk} />
            <Text style={{ color: palette.inkMuted, fontSize: 14.5, marginTop: 12, fontWeight: '600' }}>
              Opening Saylo...
            </Text>
          </View>
        </MobileFrame>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
      <MobileFrame palette={palette}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: palette.canvas },
          }}
        >
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="step/[id]" />
          <Stack.Screen name="scene/[id]" />
          <Stack.Screen name="lesson/[id]" />
        </Stack>
      </MobileFrame>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
});
