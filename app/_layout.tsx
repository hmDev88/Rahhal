// ============================================================
// RAHHAL | رحّال — Expo Router Root Layout
// ============================================================

import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { ReducedMotionConfig, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import {
  NotoSansArabic_400Regular,
  NotoSansArabic_500Medium,
  NotoSansArabic_600SemiBold,
  NotoSansArabic_700Bold,
} from '@expo-google-fonts/noto-sans-arabic';
import { View, ActivityIndicator, StyleSheet, LogBox } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { Colors } from '../constants/tokens';

LogBox.ignoreLogs([
  'Reduced motion setting is enabled on this device',
  'Reduced motion setting is overwritten with mode',
]);

export default function RootLayout() {
  const setFontsLoaded = useAppStore((s) => s.setFontsLoaded);

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    NotoSansArabic_400Regular,
    NotoSansArabic_500Medium,
    NotoSansArabic_600SemiBold,
    NotoSansArabic_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      setFontsLoaded(true);
    }
  }, [fontsLoaded, fontError, setFontsLoaded]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.goldLight} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <ReducedMotionConfig mode={ReduceMotion.Never} />
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={Colors.inkDeep} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.inkDeep } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="generating" options={{ presentation: 'card', gestureEnabled: false }} />
          <Stack.Screen name="splash" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.inkDeep },
  loading: { flex: 1, backgroundColor: Colors.inkDeep, alignItems: 'center', justifyContent: 'center' },
});
