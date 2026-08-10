// Legacy screen: the runtime Companion route lives in app/(tabs)/companion.tsx.
// ============================================================
// RAHHAL | رحّال — Companion Screen (Active In-Trip)
// ============================================================

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  ReduceMotion,
} from 'react-native-reanimated';
import {
  Radio,
  CheckCircle2,
  Bell,
  Zap,
  ChevronRight,
  ChevronLeft,
  Navigation,
  Clock,
  Trophy,
  MapPin,
  ArrowRight,
} from 'lucide-react-native';

import { Colors, Spacing, Radius, Typography, Shadow, HIT_SLOP } from '../../constants/tokens';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import type { Language, Stop } from '../../types';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const MAP_H = SCREEN_H * 0.38;

// ============================================================
// Pulsing dot animation
// ============================================================
function PulsingDot({ size = 12, color = Colors.emerald }: { size?: number; color?: string }) {
  const scale  = useSharedValue(1);
  const opac   = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        ReduceMotion.Never,
        withTiming(1.6, { duration: 900, easing: Easing.out(Easing.ease), reduceMotion: ReduceMotion.Never }),
        withTiming(1.0, { duration: 700, easing: Easing.in(Easing.ease), reduceMotion: ReduceMotion.Never }),
      ),
      -1,
      false,
      undefined,
      ReduceMotion.Never,
    );
    opac.value = withRepeat(
      withSequence(
        ReduceMotion.Never,
        withTiming(0.3, { duration: 900, reduceMotion: ReduceMotion.Never }),
        withTiming(1.0, { duration: 700, reduceMotion: ReduceMotion.Never }),
      ),
      -1,
      false,
      undefined,
      ReduceMotion.Never,
    );
  }, [scale, opac]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opac.value,
  }));

  return (
    <View style={{ width: size * 2.4, height: size * 2.4, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            width: size * 2.4,
            height: size * 2.4,
            borderRadius: size * 1.2,
            backgroundColor: color,
            opacity: 0.25,
            position: 'absolute',
          },
          outerStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

// ============================================================
// Mock Map Canvas
// ============================================================
function MockMapCanvas({
  stops,
  currentIndex,
  lang,
  isRTL,
}: {
  stops: Stop[];
  currentIndex: number;
  lang: Language;
  isRTL: boolean;
}) {
  // Grid dot pattern: 8 cols × 6 rows
  const COLS = 8;
  const ROWS = 6;
  const DOT_SPACING_X = (SCREEN_W - 32) / (COLS - 1);
  const DOT_SPACING_Y = (MAP_H - 48) / (ROWS - 1);

  // Simplified stop positions distributed across the map canvas
  const stopPositions = stops.map((_, i) => {
    const fraction = stops.length > 1 ? i / (stops.length - 1) : 0.5;
    return {
      x: 24 + fraction * (SCREEN_W - 64),
      y: 60 + (i % 2 === 0 ? 0 : 40) + (MAP_H - 160) * 0.4,
    };
  });

  return (
    <View style={mapStyles.container}>
      {/* Grid dots */}
      {Array.from({ length: ROWS }).map((_, row) =>
        Array.from({ length: COLS }).map((_, col) => (
          <View
            key={`dot-${row}-${col}`}
            style={[
              mapStyles.gridDot,
              {
                left: 16 + col * DOT_SPACING_X,
                top:  24 + row * DOT_SPACING_Y,
              },
            ]}
          />
        )),
      )}

      {/* Route lines between stops */}
      {stopPositions.map((pos, i) => {
        if (i === 0) return null;
        const prev = stopPositions[i - 1];
        const dx   = pos.x - prev.x;
        const dy   = pos.y - prev.y;
        const len  = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const isPast = i <= currentIndex;
        return (
          <View
            key={`line-${i}`}
            style={[
              mapStyles.routeLine,
              {
                width:  len,
                left:   prev.x,
                top:    prev.y - 1,
                transform: [{ rotate: `${angle}deg` }],
                backgroundColor: isPast ? Colors.emerald : Colors.inkBorder,
                transformOrigin: 'left center',
              },
            ]}
          />
        );
      })}

      {/* Stop markers */}
      {stopPositions.map((pos, i) => {
        const isCurrent = i === currentIndex;
        const isPast    = i < currentIndex;
        return (
          <View
            key={`marker-${i}`}
            style={[
              mapStyles.markerWrap,
              { left: pos.x - 14, top: pos.y - 14 },
            ]}
          >
            <View
              style={[
                mapStyles.marker,
                isCurrent && mapStyles.markerCurrent,
                isPast    && mapStyles.markerPast,
              ]}
            >
              {isPast
                ? <CheckCircle2 size={12} color={Colors.inkDeep} />
                : <Text style={mapStyles.markerNum}>{i + 1}</Text>}
            </View>
          </View>
        );
      })}

      {/* Pulsing current location dot */}
      {stopPositions[currentIndex] && (
        <View
          style={[
            mapStyles.locationDotWrap,
            {
              left: stopPositions[currentIndex].x - 15,
              top:  stopPositions[currentIndex].y - 32,
            },
          ]}
        >
          <PulsingDot size={10} color={Colors.emerald} />
        </View>
      )}

      {/* Current stop label */}
      {stops[currentIndex] && (
        <View
          style={[
            mapStyles.currentLabel,
            {
              left: Math.max(8, Math.min(SCREEN_W - 160, (stopPositions[currentIndex]?.x ?? 0) - 60)),
              top:  (stopPositions[currentIndex]?.y ?? 0) + 20,
            },
          ]}
        >
          <Text style={mapStyles.currentLabelText} numberOfLines={1}>
            {stops[currentIndex].name[lang]}
          </Text>
        </View>
      )}

      {/* Map label */}
      <View style={mapStyles.mapLabel}>
        <Navigation size={10} color={Colors.textMuted} />
        <Text style={mapStyles.mapLabelText}>RAHHAL Navigator</Text>
      </View>
    </View>
  );
}

const mapStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: MAP_H,
    backgroundColor: Colors.inkBase,
    position: 'relative',
    overflow: 'hidden',
  },
  gridDot: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.inkBorder,
    opacity: 0.6,
  },
  routeLine: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
  },
  markerWrap: {
    position: 'absolute',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.inkMid,
    borderWidth: 2,
    borderColor: Colors.inkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerCurrent: {
    backgroundColor: Colors.emerald,
    borderColor: Colors.emeraldLight,
    ...Shadow.emerald,
  },
  markerPast: {
    backgroundColor: Colors.emeraldMuted,
    borderColor: Colors.emeraldMuted,
  },
  markerNum: {
    fontSize: 10,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
  },
  locationDotWrap: {
    position: 'absolute',
  },
  currentLabel: {
    position: 'absolute',
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.emeraldMuted,
    paddingHorizontal: 6,
    paddingVertical: 3,
    maxWidth: 150,
  },
  currentLabelText: {
    fontSize: Typography.size.xs,
    color: Colors.emeraldLight,
    fontWeight: Typography.weight.semibold,
  },
  mapLabel: {
    position: 'absolute',
    bottom: 8,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    opacity: 0.5,
  },
  mapLabelText: {
    fontSize: 9,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
});

// ============================================================
// Progress Bar
// ============================================================
function TripProgressBar({
  current,
  total,
  fontRegular,
  isRTL,
}: {
  current: number;
  total: number;
  fontRegular: string;
  isRTL: boolean;
}) {
  const progress = total > 0 ? (current + 1) / total : 0;
  const widthAnim = useSharedValue(0);

  useEffect(() => {
    widthAnim.value = withSpring(progress, { damping: 14, stiffness: 100, reduceMotion: ReduceMotion.Never });
  }, [progress, widthAnim]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthAnim.value * 100}%` as unknown as number,
  }));

  return (
    <View style={progressStyles.wrapper}>
      <View style={progressStyles.track}>
        <Animated.View style={[progressStyles.fill, fillStyle]} />
      </View>
      <Text style={[progressStyles.label, { fontFamily: fontRegular }]}>
        {current + 1} / {total}
      </Text>
    </View>
  );
}

const progressStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.px3,
    paddingHorizontal: Spacing.px4,
  },
  track: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.emerald,
    borderRadius: Radius.full,
  },
  label: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    minWidth: 32,
    textAlign: 'right',
  },
});

// ============================================================
// Current + Next stop panel
// ============================================================
function StopPanel({
  stops,
  currentIndex,
  onMarkDone,
  t,
  fontBold,
  fontRegular,
  isRTL,
  lang,
}: {
  stops: Stop[];
  currentIndex: number;
  onMarkDone: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
  lang: Language;
}) {
  const current = stops[currentIndex];
  const next    = stops[currentIndex + 1];

  if (!current) return null;

  return (
    <View style={panelStyles.card}>
      {/* Current stop */}
      <Text style={[panelStyles.sectionLabel, { fontFamily: fontBold }]}>
        {t('companionCurrent')}
      </Text>
      <View style={[panelStyles.stopRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Image
          source={{ uri: current.image }}
          style={panelStyles.thumbnail}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        <View style={panelStyles.stopInfo}>
          <Text style={[panelStyles.stopName, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={2}>
            {current.name[lang]}
          </Text>
          <View style={[panelStyles.stopMeta, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Clock size={12} color={Colors.emerald} />
            <Text style={[panelStyles.stopMetaText, { fontFamily: fontRegular }]}>
              {current.duration[lang]}
            </Text>
          </View>
          <View style={[panelStyles.etaBadge, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <MapPin size={10} color={Colors.textMuted} />
            <Text style={[panelStyles.etaText, { fontFamily: fontRegular }]}>
              {current.arrivalTime}
            </Text>
          </View>
        </View>
      </View>

      {/* Mark as done */}
      <Pressable
        style={[panelStyles.doneBtn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        onPress={onMarkDone}
        accessibilityRole="button"
      >
        <CheckCircle2 size={18} color={Colors.inkDeep} />
        <Text style={[panelStyles.doneBtnText, { fontFamily: fontBold }]}>
          {t('companionMarkDone')} — {t('companionDone')}
        </Text>
      </Pressable>

      {/* Next stop preview */}
      {next && (
        <View style={panelStyles.nextWrap}>
          <Text style={[panelStyles.sectionLabel, { fontFamily: fontBold, color: Colors.textMuted }]}>
            {t('companionNext')}
          </Text>
          <View style={[panelStyles.nextRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Image
              source={{ uri: next.image }}
              style={panelStyles.nextThumbnail}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <View style={{ flex: 1 }}>
              <Text style={[panelStyles.nextName, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
                {next.name[lang]}
              </Text>
              <Text style={[panelStyles.nextMeta, { fontFamily: fontRegular, textAlign: isRTL ? 'right' : 'left' }]}>
                {next.arrivalTime} · {next.duration[lang]}
              </Text>
            </View>
            {isRTL ? <ChevronLeft size={16} color={Colors.textMuted} /> : <ChevronRight size={16} color={Colors.textMuted} />}
          </View>
        </View>
      )}
    </View>
  );
}

const panelStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px4,
    gap: Spacing.px3,
    marginHorizontal: Spacing.px4,
    ...Shadow.lg,
  },
  sectionLabel: {
    fontSize: Typography.size.xs,
    color: Colors.emerald,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: Typography.weight.bold,
  },
  stopRow: {
    alignItems: 'flex-start',
    gap: Spacing.px3,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: Radius.sm,
  },
  stopInfo: {
    flex: 1,
    gap: 4,
  },
  stopName: {
    fontSize: Typography.size.base,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
    lineHeight: Typography.size.base * Typography.leading.snug,
  },
  stopMeta: {
    alignItems: 'center',
    gap: 4,
  },
  stopMetaText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  etaBadge: {
    alignItems: 'center',
    gap: 4,
  },
  etaText: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
  },
  doneBtn: {
    backgroundColor: Colors.emerald,
    borderRadius: Radius.md,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    ...Shadow.emerald,
  },
  doneBtnText: {
    fontSize: Typography.size.sm,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
  nextWrap: {
    borderTopWidth: 1,
    borderTopColor: Colors.inkBorder,
    paddingTop: Spacing.px3,
    gap: Spacing.px2,
  },
  nextRow: {
    alignItems: 'center',
    gap: Spacing.px3,
    opacity: 0.6,
  },
  nextThumbnail: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
  },
  nextName: {
    fontSize: Typography.size.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.semibold,
  },
  nextMeta: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
  },
});

// ============================================================
// Trip Complete State
// ============================================================
function TripComplete({
  t,
  fontBold,
  fontRegular,
  isRTL,
}: {
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  const scaleAnim = useSharedValue(0.8);
  useEffect(() => {
    scaleAnim.value = withSpring(1, { damping: 12, stiffness: 120, reduceMotion: ReduceMotion.Never });
  }, [scaleAnim]);
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleAnim.value }] }));

  return (
    <Animated.View style={[completeStyles.container, scaleStyle]}>
      <Trophy size={64} color={Colors.emerald} />
      <Text style={[completeStyles.title, { fontFamily: fontBold, textAlign: 'center' }]}>
        {t('companionTripDone')}
      </Text>
      <Text style={[completeStyles.sub, { fontFamily: fontRegular, textAlign: 'center' }]}>
        {t('companionTripDoneSub')}
      </Text>
      <Pressable
        style={[completeStyles.btn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        onPress={() => router.replace('/')}
        accessibilityRole="button"
      >
        <Text style={[completeStyles.btnText, { fontFamily: fontBold }]}>
          {isRTL ? 'العودة للرئيسية' : 'Back to Discover'}
        </Text>
        <ArrowRight size={18} color={Colors.inkDeep} />
      </Pressable>
    </Animated.View>
  );
}

const completeStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px4,
    paddingHorizontal: Spacing.px8,
  },
  title: {
    fontSize: Typography.size.xxl,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
  },
  sub: {
    fontSize: Typography.size.base,
    color: Colors.textSecondary,
    lineHeight: Typography.size.base * Typography.leading.relaxed,
  },
  btn: {
    backgroundColor: Colors.emerald,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.px8,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    marginTop: Spacing.px4,
    ...Shadow.emerald,
  },
  btnText: {
    fontSize: Typography.size.base,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
});

// ============================================================
// Main Screen
// ============================================================
export function CompanionScreen() {
  const {
    lang,
    stops,
    currentStopIndex,
    advanceStop,
    bellHistory,
    triggerSmartBell,
    triggerAdapt,
    setCompanionActive,
  } = useAppStore();
  const { t, dir } = useTranslation(lang as Language);

  const isRTL     = dir === 'rtl';
  const fontBold    = isRTL ? 'NotoSansArabic_700Bold' : 'Inter_700Bold';
  const fontRegular = isRTL ? 'NotoSansArabic_400Regular' : 'Inter_400Regular';

  const isComplete = currentStopIndex >= stops.length - 1 && stops.length > 0;

  const handleMarkDone = useCallback(() => {
    if (currentStopIndex < stops.length - 1) {
      advanceStop();
    }
  }, [currentStopIndex, stops.length, advanceStop]);

  useEffect(() => {
    setCompanionActive(true);
    return () => { /* keep active while screen is mounted */ };
  }, [setCompanionActive]);

  if (stops.length === 0) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <View style={styles.emptyWrap}>
          <MapPin size={40} color={Colors.textMuted} />
          <Text style={[styles.emptyText, { fontFamily: fontBold }]}>
            {isRTL ? 'لا توجد محطات' : 'No stops in your trip'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.inkDeep} />

      {isComplete ? (
        <TripComplete t={t} fontBold={fontBold} fontRegular={fontRegular} isRTL={isRTL} />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Status bar */}
          <View style={[styles.statusBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={[styles.liveBadge, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <PulsingDot size={7} color={Colors.emerald} />
              <Text style={[styles.liveBadgeText, { fontFamily: fontBold }]}>
                {t('companionActive')}
              </Text>
            </View>
            <View style={styles.stopCountBadge}>
              <Text style={[styles.stopCountText, { fontFamily: fontRegular }]}>
                {t('companionStopOf', {
                  current: String(currentStopIndex + 1),
                  total:   String(stops.length),
                })}
              </Text>
            </View>
          </View>

          {/* Map canvas */}
          <MockMapCanvas
            stops={stops}
            currentIndex={currentStopIndex}
            lang={lang as Language}
            isRTL={isRTL}
          />

          {/* Progress bar */}
          <View style={styles.progressWrap}>
            <TripProgressBar
              current={currentStopIndex}
              total={stops.length}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          </View>

          {/* Stop panel */}
          <StopPanel
            stops={stops}
            currentIndex={currentStopIndex}
            onMarkDone={handleMarkDone}
            t={t}
            fontBold={fontBold}
            fontRegular={fontRegular}
            isRTL={isRTL}
            lang={lang as Language}
          />

          {/* Smart bell history badge */}
          {bellHistory.length > 0 && (
            <View style={[styles.bellBadge, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Bell size={14} color={Colors.emerald} />
              <Text style={[styles.bellBadgeText, { fontFamily: fontRegular }]}>
                {t('companionBellTitle')}: {bellHistory.length}
              </Text>
            </View>
          )}

          {/* Demo buttons */}
          <View style={styles.demoSection}>
            <Text style={[styles.demoLabel, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('companionSimulate')}
            </Text>
            <View style={[styles.demoRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                style={[styles.demoBtn, styles.demoBtnEmerald, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
                onPress={triggerSmartBell}
                accessibilityRole="button"
              >
                <Bell size={16} color={Colors.inkDeep} />
                <Text style={[styles.demoBtnText, { fontFamily: fontBold, color: Colors.inkDeep }]}>
                  {t('companionTestBell')}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.demoBtn, styles.demoBtnAmber, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
                onPress={triggerAdapt}
                accessibilityRole="button"
              >
                <Zap size={16} color={Colors.inkDeep} />
                <Text style={[styles.demoBtnText, { fontFamily: fontBold, color: Colors.inkDeep }]}>
                  {t('companionTestAdapt')}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

// ---- need router import ----
import { router } from 'expo-router';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.inkDeep,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.px16,
    gap: Spacing.px4,
  },
  statusBar: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.px4,
    paddingVertical: Spacing.px3,
    gap: Spacing.px2,
  },
  liveBadge: {
    alignItems: 'center',
    gap: Spacing.px2,
    backgroundColor: Colors.emeraldSurface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.px3,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.emeraldMuted,
  },
  liveBadgeText: {
    fontSize: Typography.size.xs,
    color: Colors.emeraldLight,
    fontWeight: Typography.weight.bold,
  },
  stopCountBadge: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.px3,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  stopCountText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  progressWrap: {
    paddingVertical: Spacing.px2,
  },
  bellBadge: {
    alignSelf: 'flex-start',
    marginHorizontal: Spacing.px4,
    alignItems: 'center',
    gap: Spacing.px2,
    backgroundColor: Colors.emeraldSurface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.px3,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.emeraldMuted,
  },
  bellBadgeText: {
    fontSize: Typography.size.xs,
    color: Colors.emeraldLight,
  },
  demoSection: {
    paddingHorizontal: Spacing.px4,
    gap: Spacing.px3,
  },
  demoLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: Typography.weight.semibold,
  },
  demoRow: {
    gap: Spacing.px3,
  },
  demoBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  demoBtnEmerald: {
    backgroundColor: Colors.emerald,
    ...Shadow.emerald,
  },
  demoBtnAmber: {
    backgroundColor: Colors.amber,
    ...Shadow.amber,
  },
  demoBtnText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px4,
  },
  emptyText: {
    fontSize: Typography.size.lg,
    color: Colors.textMuted,
  },
});
