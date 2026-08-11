// ============================================================
// RAHHAL | رحّال — Generating Screen (route)
// ============================================================

import { useEffect, useState, useRef } from 'react';
import {
  Animated, Easing as RNEasing, View, StyleSheet, Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../localization';
import { Colors, Spacing, Radius, Typography } from '../constants/tokens';
import { RahhalText } from '../components/ui';
import { RahhalLogo } from '../components/RahhalLogo';
import { EnvironmentalTexture } from '../components/DesertEnvironment';

const STEP_DURATION = 950;

export default function GeneratingScreen() {
  const lang = useAppStore((s) => s.lang);
  const setIsGenerating = useAppStore((s) => s.setIsGenerating);
  const { t } = useTranslation(lang);
  const [step, setStep] = useState(0);

  const steps = [
    t('genStep1'), t('genStep2'), t('genStep3'),
    t('genStep4'), t('genStep5'), t('genStep6'),
  ];

  // Rotating animation using built-in Animated
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotationAnim, {
        toValue: 1,
        duration: 4000,
        easing: RNEasing.linear,
        useNativeDriver: true,
      })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const rotStyle = {
    transform: [{ rotate: rotationAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
  };
  const pulseStyle = {
    transform: [{ scale: pulseAnim }],
  };

  const apiError = useAppStore((s) => s.apiError);

  useEffect(() => {
    if (apiError) return; // Don't run intervals if we are in an error state

    setIsGenerating(true);
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(timer);
        setTimeout(async () => {
          const fetchApi = useAppStore.getState().fetchItineraryFromApi;
          await fetchApi();
          const currentError = useAppStore.getState().apiError;
          if (!currentError) {
            setIsGenerating(false);
            router.replace('/(tabs)/itinerary');
          }
        }, 600);
        return prev;
      });
    }, STEP_DURATION);
    return () => clearInterval(timer);
  }, [setIsGenerating, steps.length, apiError]);

  const retry = () => {
    useAppStore.setState({ apiError: null });
    setStep(0);
  };

  const goHome = () => {
    useAppStore.setState({ apiError: null });
    router.replace('/(tabs)/discover');
  };

  // Progress width
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <View style={styles.screen}>
      <EnvironmentalTexture />
      {/* Logo animation */}
      <View style={styles.logoWrap}>
        <Animated.View style={[styles.outerRing, pulseStyle]} />
        <Animated.View style={[styles.innerRing, rotStyle]}>
          <RahhalLogo size={56} color={Colors.gold} showBackground={false} />
        </Animated.View>
      </View>

      {/* Title */}
      <View style={styles.titleBlock}>
        <RahhalText lang={lang} size="lg" weight="bold" textAlign="center">
          {t('genTitle')}
        </RahhalText>
        <RahhalText lang={lang} size="sm" color={Colors.textMuted} textAlign="center" style={{ marginTop: Spacing.px2 }}>
          {t('genSubtitle')}
        </RahhalText>
      </View>

      <View style={styles.liveStatusCard}>
        <Animated.View style={[styles.statusGlow, pulseStyle]} />
        <View style={[styles.statusLine, { flexDirection: lang === 'ar' ? 'row-reverse' : 'row' }]}>
          <View style={styles.statusOrbWrap}>
            <Animated.View style={[styles.statusOrbPulse, pulseStyle]} />
            <View style={styles.statusOrb} />
          </View>
          <RahhalText
            lang={lang}
            size="sm"
            weight="semibold"
            color={Colors.textPrimary}
            textAlign={lang === 'ar' ? 'right' : 'left'}
            style={{ flex: 1 }}
          >
            {steps[step]}
          </RahhalText>
        </View>
      </View>

      {/* Progress bar */}
      {!apiError ? (
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      ) : (
        <View style={{ alignItems: 'center', width: '100%', gap: Spacing.px4 }}>
          <RahhalText lang={lang} size="sm" color={Colors.error} textAlign="center">
            {apiError}
          </RahhalText>
          <View style={{ flexDirection: 'column', gap: Spacing.px3, marginTop: Spacing.px2, width: '100%' }}>
            <Pressable style={styles.homeBtn} onPress={goHome}>
              <RahhalText lang={lang} size="md" weight="medium" color={Colors.textSecondary}>
                {lang === 'ar' ? 'العودة الى الرئيسية' : 'Return to Home'}
              </RahhalText>
            </Pressable>
            <Pressable style={styles.retryBtn} onPress={retry}>
              <RahhalText lang={lang} size="md" weight="bold" color={Colors.inkDeep}>
                {lang === 'ar' ? 'حاول مرة أخرى' : 'Try Again'}
              </RahhalText>
            </Pressable>
          </View>
        </View>
      )}

      {/* Mock data notice */}
      <RahhalText lang={lang} size="xs" color={Colors.textMuted} textAlign="center" style={{ marginTop: Spacing.px4 }}>
        {t('mockData')}
      </RahhalText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.inkDeep,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.px6,
    gap: Spacing.px6,
  },
  logoWrap: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.gold + '16',
  },
  innerRing: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: Colors.inkMid,
    borderWidth: 1,
    borderColor: Colors.gold + '44',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: { alignItems: 'center', gap: 4 },
  liveStatusCard: {
    width: '100%',
    backgroundColor: 'rgba(23,24,20,0.82)',
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.gold + '33',
    padding: Spacing.px4,
    overflow: 'hidden',
  },
  statusGlow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: Colors.gold + '12',
    top: -70,
    start: -42,
  },
  statusLine: {
    alignItems: 'center',
    gap: Spacing.px3,
  },
  statusOrbWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statusOrbPulse: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.gold + '26',
  },
  statusOrb: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.goldLight,
  },
  progressTrack: {
    width: '100%',
    height: 3,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.goldLight,
    borderRadius: Radius.full,
  },
  retryBtn: {
    backgroundColor: Colors.goldLight,
    paddingHorizontal: Spacing.px6,
    paddingVertical: Spacing.px3,
    borderRadius: Radius.xl,
    alignItems: 'center',
    width: '100%',
  },
  homeBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    paddingHorizontal: Spacing.px6,
    paddingVertical: Spacing.px3,
    borderRadius: Radius.xl,
    alignItems: 'center',
    width: '100%',
  },
});
