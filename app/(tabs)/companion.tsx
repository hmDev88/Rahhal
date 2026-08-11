// ============================================================
// RAHHAL | Live Companion Tab Screen
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import {
  View, ScrollView, Pressable, StyleSheet,
  Text, Modal, Animated, type DimensionValue,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bell,
  Check,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Clock,
  CircleDollarSign,
  Target,
  TriangleAlert,
  Trophy,
  Route,
  Luggage,
  Sparkles,
  type LucideIcon,
} from 'lucide-react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import { Colors, Spacing, Radius, Shadow, HIT_SLOP } from '../../constants/tokens';
import { RahhalText } from '../../components/ui';
import { EnvironmentalTexture } from '../../components/DesertEnvironment';
import { RahhalImage } from '../../components/RahhalImage';
import type { Stop } from '../../types';

function getRouteMarkerPosition(index: number, total: number): { x: DimensionValue; y: DimensionValue } {
  if (total <= 1) return { x: '48%', y: '45%' };

  const progress = index / (total - 1);
  const x = 15 + progress * 65;
  const y = 72 - progress * 50 + Math.sin(progress * Math.PI * 1.35) * 6;

  return {
    x: `${x}%` as DimensionValue,
    y: `${y}%` as DimensionValue,
  };
}

function MockMap({
  currentIndex,
  onSelectStop,
}: {
  currentIndex: number;
  onSelectStop: (stop: Stop) => void;
}) {
  const lang = useAppStore((s) => s.lang);
  const stops = useAppStore((s) => s.stops);
  const { t } = useTranslation(lang);
  const current = stops[currentIndex];
  const markerPositions = stops.map((_, index) => getRouteMarkerPosition(index, stops.length));
  const currentPosition = markerPositions[currentIndex];

  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.8, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);
  const pulseStyle = {
    transform: [{ scale: pulseAnim }],
    opacity: pulseAnim.interpolate({ inputRange: [1, 1.8], outputRange: [1, 0.2] }),
  };

  return (
    <View style={styles.mapCanvas}>
      <Svg width="100%" height="100%" viewBox="0 0 360 180" preserveAspectRatio="none" style={StyleSheet.absoluteFillObject}>
        <Path d="M0 136 C42 116 70 128 103 108 C137 87 161 91 192 67 C222 44 262 43 360 16 L360 180 L0 180 Z" fill="#2F281C" opacity={0.9} />
        <Path d="M0 165 C56 139 91 154 138 129 C188 101 218 104 360 66" stroke={Colors.duneGold} strokeWidth={1.4} opacity={0.25} fill="none" />
        <Path d="M0 144 C47 121 85 134 126 112 C173 87 219 91 360 42" stroke={Colors.goldLight} strokeWidth={1} opacity={0.2} fill="none" />
        <Path d="M12 103 C53 84 90 92 129 74 C171 55 220 57 347 25" stroke={Colors.duneGold} strokeWidth={0.8} opacity={0.18} fill="none" />
        <Path d="M10 67 C48 52 91 54 130 42 C172 29 226 26 350 10" stroke={Colors.duneGold} strokeWidth={0.8} opacity={0.12} fill="none" />
        <Path d="M55 150 C83 132 107 121 135 109 C166 96 183 81 203 69 C229 53 251 39 288 31" stroke={Colors.duneGold} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.22} fill="none" />
        <Path d="M55 150 C83 132 107 121 135 109 C166 96 183 81 203 69 C229 53 251 39 288 31" stroke={Colors.duneGold} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Circle cx="315" cy="50" r="52" fill={Colors.duneGold} opacity={0.08} />
        <Circle cx="70" cy="42" r="2" fill={Colors.duneGold} opacity={0.34} />
        <Circle cx="238" cy="125" r="1.6" fill={Colors.duneGold} opacity={0.3} />
        <Circle cx="182" cy="32" r="1.3" fill={Colors.duneGold} opacity={0.24} />
      </Svg>

      {stops.map((stop, idx) => {
        const pos = markerPositions[idx];
        return (
        <Pressable
          key={stop.id}
          onPress={() => onSelectStop(stop)}
          style={[styles.mapPinButton, { top: pos.y, left: pos.x }]}
          accessibilityRole="button"
          accessibilityLabel={stop.name[lang]}
          hitSlop={HIT_SLOP}
        >
          <View
            style={[styles.stopMarker, {
              backgroundColor: idx < currentIndex ? Colors.emerald :
                idx === currentIndex ? Colors.duneGold : '#2C332B',
              borderColor: idx === currentIndex ? Colors.sandLight : Colors.sand + '66',
            }]}
          >
            {idx < currentIndex && <Check size={8} color={Colors.textInverse} />}
            {idx >= currentIndex && (
              <Text style={[styles.stopMarkerNum, {
                color: idx === currentIndex ? Colors.inkBase : Colors.sand,
              }]}>{idx + 1}</Text>
            )}
          </View>
        </Pressable>
        );
      })}

      {currentPosition && (
        <View style={[styles.locationWrap, {
          top: currentPosition.y,
          left: currentPosition.x,
        }]}>
          <Animated.View style={[styles.locationPulse, pulseStyle]} />
          <View style={styles.locationDot} />
        </View>
      )}

      <View style={styles.mapLabel}>
        {current && (
          <RahhalText lang={lang} size="xs" weight="semibold" textAlign="center">
            {t('companionHeadingTo')}: {current.name[lang]}
          </RahhalText>
        )}
        <RahhalText lang={lang} size="xs" color={Colors.textMuted} textAlign="center">
          {t('companionMapInfo')}
        </RahhalText>
      </View>
    </View>
  );
}

function InlineMetric({
  Icon,
  children,
  lang,
}: {
  Icon: LucideIcon;
  children: React.ReactNode;
  lang: 'ar' | 'en';
}) {
  return (
    <View style={styles.inlineMetric}>
      <Icon size={12} color={Colors.textMuted} strokeWidth={1.8} />
      <RahhalText lang={lang} size="xs" color={Colors.textMuted}>{children}</RahhalText>
    </View>
  );
}

export default function CompanionScreen() {
  const lang = useAppStore((s) => s.lang);
  const itinerary = useAppStore((s) => s.itinerary);
  const stops = useAppStore((s) => s.stops);
  const currentStopIndex = useAppStore((s) => s.currentStopIndex);
  const advanceStop = useAppStore((s) => s.advanceStop);
  const addCompletedTrip = useAppStore((s) => s.addCompletedTrip);
  const isTripCompleted = useAppStore((s) => s.isTripCompleted);
  const fetchSmartAlternativeStop = useAppStore((s) => s.fetchSmartAlternativeStop);
  const bellHistory = useAppStore((s) => s.bellHistory);
  const showSmartBell = useAppStore((s) => s.showSmartBell);
  const showAdaptModal = useAppStore((s) => s.showAdaptModal);
  const { t, dir } = useTranslation(lang);
  const [previewStop, setPreviewStop] = useState<Stop | null>(null);
  const [showTrafficAlert, setShowTrafficAlert] = useState(false);

  // Demo simulation timer: Trigger traffic alert automatically 10s after entering companion screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTrafficAlert(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleChangeStop = async () => {
    setShowTrafficAlert(false);
    await fetchSmartAlternativeStop(current?.id, 'traffic');
  };

  const handleContinueTrip = () => {
    setShowTrafficAlert(false);
  };

  const current = stops[currentStopIndex];
  const next = stops[currentStopIndex + 1];
  const isLast = currentStopIndex === stops.length - 1;
  const allDone = isLast;
  const isSaved = itinerary ? isTripCompleted(itinerary.id) : false;
  const ChevronIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const statusPulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(statusPulse, { toValue: 0.3, duration: 700, useNativeDriver: true }),
        Animated.timing(statusPulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [statusPulse]);
  const statusStyle = { opacity: statusPulse };

  const progressPct = stops.length > 1
    ? (currentStopIndex / (stops.length - 1)) * 100
    : 100;

  return (
    <View style={styles.screen}>
      <EnvironmentalTexture />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.statusBar, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
          <View style={[styles.activeBadge, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <Animated.View style={[styles.pulseDot, statusStyle]} />
            <RahhalText lang={lang} size="xs" weight="bold" color={Colors.goldLight}>
              {t('companionActive')}
            </RahhalText>
          </View>
          <RahhalText lang={lang} size="xs" color={Colors.textMuted}>
            {t('companionStopOf', { current: currentStopIndex + 1, total: stops.length })}
          </RahhalText>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        <MockMap currentIndex={currentStopIndex} onSelectStop={setPreviewStop} />

        {current && (
          <View style={styles.stopsPanel}>
            <View>
              <RahhalText lang={lang} size="xs" weight="bold" color={Colors.textMuted} style={{ marginBottom: Spacing.px2 }}>
                {t('companionCurrent')}
              </RahhalText>
              <View style={[styles.stopRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                <RahhalImage uri={current.image} style={styles.stopThumb} fallbackLabel={current.name[lang]} />
                <View style={{ flex: 1 }}>
                  <RahhalText lang={lang} size="base" weight="bold" numberOfLines={1}>{current.name[lang]}</RahhalText>
                  <RahhalText lang={lang} size="sm" color={Colors.textMuted}>{current.duration[lang]}</RahhalText>
                </View>
                <View style={{ flexDirection: dir === 'rtl' ? 'row-reverse' : 'row', gap: 6, alignItems: 'center' }}>
                  <Pressable
                    onPress={() => fetchSmartAlternativeStop(current.id, 'traffic')}
                    style={styles.altBtn}
                    accessibilityRole="button"
                  >
                    <Sparkles size={13} color={Colors.duneGold} />
                    <RahhalText lang={lang} size="xs" weight="bold" color={Colors.duneGold}>
                      {lang === 'ar' ? 'بديل ذكي' : 'Smart Alt'}
                    </RahhalText>
                  </Pressable>

                  {!isLast && (
                    <Pressable
                      onPress={advanceStop}
                      style={styles.doneBtn}
                      accessibilityRole="button"
                      accessibilityLabel={t('companionMarkDone')}
                    >
                      <Check size={14} color={Colors.textInverse} />
                      <RahhalText lang={lang} size="xs" weight="bold" color={Colors.textInverse}>
                        {t('companionMarkDone')}
                      </RahhalText>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>

            {next && <View style={styles.divider} />}

            {next && (
              <Pressable
                onPress={() => setPreviewStop(next)}
                style={({ pressed }) => [
                  styles.nextStopCard,
                  { opacity: pressed ? 0.78 : 0.86 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${t('companionNext')}: ${next.name[lang]}`}
                hitSlop={HIT_SLOP}
              >
                <RahhalText lang={lang} size="xs" weight="bold" color={Colors.textMuted} style={{ marginBottom: Spacing.px2 }}>
                  {t('companionNext')}
                </RahhalText>
                <View style={[styles.stopRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                  <RahhalImage uri={next.image} style={styles.stopThumbSm} fallbackLabel={next.name[lang]} />
                  <View style={{ flex: 1 }}>
                    <RahhalText lang={lang} size="sm" weight="semibold" numberOfLines={1}>{next.name[lang]}</RahhalText>
                    <RahhalText lang={lang} size="xs" color={Colors.textMuted}>{next.arrivalTime}</RahhalText>
                  </View>
                  <ChevronIcon size={16} color={Colors.textMuted} />
                </View>
              </Pressable>
            )}

            {allDone && (
              <View style={styles.doneState}>
                <View style={styles.doneIcon}>
                  <Trophy size={30} color={Colors.goldLight} strokeWidth={1.8} />
                </View>
                <RahhalText lang={lang} size="lg" weight="bold" color={Colors.goldLight} textAlign="center">
                  {t('companionTripDone')}
                </RahhalText>
                <RahhalText lang={lang} size="sm" color={Colors.textMuted} textAlign="center" style={{ marginBottom: 12 }}>
                  {t('companionTripDoneSub')}
                </RahhalText>

                <Pressable
                  onPress={() => {
                    addCompletedTrip(itinerary);
                    router.push('/trips' as any);
                  }}
                  style={({ pressed }) => [
                    styles.goToTripsBtn,
                    { opacity: pressed ? 0.88 : 1 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('tripsGoToTripsCTA')}
                  hitSlop={HIT_SLOP}
                >
                  <Luggage size={16} color={Colors.textInverse} strokeWidth={2} />
                  <RahhalText lang={lang} size="sm" weight="bold" color={Colors.textInverse}>
                    {t('tripsGoToTripsCTA')}
                  </RahhalText>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {bellHistory.length > 0 && (
          <View style={[styles.bellHistoryRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <Bell size={14} color={Colors.goldLight} />
            <RahhalText lang={lang} size="sm" color={Colors.textSecondary} style={{ flex: 1 }}>
              {t('companionBellTitle')}: {bellHistory.length}
            </RahhalText>
            <View style={styles.bellAccepted}>
              <Check size={12} color={Colors.goldLight} strokeWidth={1.8} />
              <RahhalText size="xs" weight="bold" color={Colors.goldLight}>
                {bellHistory.filter((b) => b.accepted).length}
              </RahhalText>
            </View>
          </View>
        )}

      </ScrollView>

      {showTrafficAlert && (
        <TrafficAlertModal
          visible={showTrafficAlert}
          onChangeStop={handleChangeStop}
          onContinue={handleContinueTrip}
        />
      )}
      {showSmartBell && <SmartBellOverlay />}
      {showAdaptModal && <DynamicAdaptOverlay />}
      {previewStop && (
        <NextStopDetails stop={previewStop} onClose={() => setPreviewStop(null)} />
      )}
    </View>
  );
}

function TrafficAlertModal({
  visible,
  onChangeStop,
  onContinue,
}: {
  visible: boolean;
  onChangeStop: () => void;
  onContinue: () => void;
}) {
  const lang = useAppStore((s) => s.lang);
  const { t, dir } = useTranslation(lang);

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" onRequestClose={onContinue}>
      <View style={styles.trafficAlertBackdrop}>
        <View style={styles.trafficAlertCard}>
          <View style={styles.trafficAmberHeader} />

          <View style={{ padding: Spacing.px5, gap: Spacing.px4 }}>
            <View style={[styles.trafficHeaderRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              <View style={styles.trafficIconBox}>
                <TriangleAlert size={24} color="#F59E0B" strokeWidth={2} />
              </View>
              <RahhalText lang={lang} size="lg" weight="bold" color={Colors.goldLight}>
                {t('trafficAlertTitle')}
              </RahhalText>
            </View>

            <RahhalText lang={lang} size="sm" color={Colors.textSecondary} style={{ lineHeight: 22 }}>
              {t('trafficAlertBody')}
            </RahhalText>

            <View style={{ gap: Spacing.px2, marginTop: 4 }}>
              <Pressable
                onPress={onChangeStop}
                style={({ pressed }) => [
                  styles.trafficBtnPrimary,
                  { opacity: pressed ? 0.88 : 1 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('trafficAlertBtnChange')}
                hitSlop={HIT_SLOP}
              >
                <Sparkles size={16} color={Colors.textInverse} strokeWidth={2} />
                <RahhalText lang={lang} size="base" weight="bold" color={Colors.textInverse}>
                  {t('trafficAlertBtnChange')}
                </RahhalText>
              </Pressable>

              <Pressable
                onPress={onContinue}
                style={({ pressed }) => [
                  styles.trafficBtnSecondary,
                  { opacity: pressed ? 0.82 : 1 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('trafficAlertBtnContinue')}
                hitSlop={HIT_SLOP}
              >
                <RahhalText lang={lang} size="sm" weight="medium" color={Colors.textSecondary}>
                  {t('trafficAlertBtnContinue')}
                </RahhalText>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function NextStopDetails({ stop, onClose }: { stop: Stop; onClose: () => void }) {
  const lang = useAppStore((s) => s.lang);
  const { t, dir } = useTranslation(lang);

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.nextDetailsBackdrop}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
        <View style={styles.nextDetailsCard}>
          <View style={[styles.nextDetailsHeader, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <RahhalImage uri={stop.image} style={styles.nextDetailsImg} fallbackLabel={stop.name[lang]} />
            <View style={{ flex: 1, gap: 3 }}>
              <RahhalText lang={lang} size="base" weight="bold" numberOfLines={2}>
                {stop.name[lang]}
              </RahhalText>
              <RahhalText lang={lang} size="xs" color={Colors.duneGold}>
                {stop.category[lang]}
              </RahhalText>
            </View>
          </View>
          <RahhalText lang={lang} size="sm" color={Colors.textSecondary}>
            {stop.description[lang]}
          </RahhalText>
          <View style={[styles.nextDetailsMetrics, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <InlineMetric Icon={Clock} lang={lang}>{t('companionArrivesAt')}: {stop.arrivalTime}</InlineMetric>
            <InlineMetric Icon={Route} lang={lang}>{stop.travelToNext?.[lang] ?? stop.duration[lang]}</InlineMetric>
          </View>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.nextDetailsClose, { opacity: pressed ? 0.82 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel={t('close')}
            hitSlop={HIT_SLOP}
          >
            <RahhalText lang={lang} size="sm" weight="bold" color={Colors.inkBase}>{t('close')}</RahhalText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function SmartBellOverlay() {
  const lang = useAppStore((s) => s.lang);
  const smartBellEvent = useAppStore((s) => s.smartBellEvent);
  const acceptBell = useAppStore((s) => s.acceptBell);
  const dismissBell = useAppStore((s) => s.dismissBell);
  const { t, dir } = useTranslation(lang);
  const insets = useSafeAreaInsets();

  const translateY = useRef(new Animated.Value(300)).current;
  useEffect(() => {
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 25, stiffness: 300 } as any).start();
  }, [translateY]);

  if (!smartBellEvent) return null;
  const { spot, distance, timeAvailable, goalAlignment } = smartBellEvent;

  return (
    <View style={styles.bellBackdrop}>
      <Pressable style={StyleSheet.absoluteFillObject} onPress={dismissBell} />
      <Animated.View style={[
        styles.bellSheet,
        { paddingBottom: Math.max(insets.bottom, Spacing.px4), transform: [{ translateY }] }
      ]}>
        <RahhalText lang={lang} size="xs" color={Colors.goldLight} style={styles.bellSlogan}>
          {t('bellBrand')}
        </RahhalText>

        <View style={[styles.bellHeader, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
          <View style={styles.bellIconWrap}>
            <Bell size={20} color={Colors.goldLight} />
          </View>
          <RahhalText lang={lang} size="base" weight="bold" color={Colors.goldLight} style={{ flex: 1 }}>
            {t('bellTitle')}
          </RahhalText>
        </View>
        <RahhalText lang={lang} size="sm" color={Colors.textSecondary} style={{ marginBottom: Spacing.px4 }}>
          {smartBellEvent.description[lang]}
        </RahhalText>

        <View style={styles.bellSpotCard}>
          <RahhalImage uri={spot.image} style={styles.bellSpotImg} fallbackLabel={spot.name[lang]} />
          <View style={{ flex: 1, gap: 4 }}>
            <RahhalText lang={lang} size="base" weight="bold" numberOfLines={1}>{spot.name[lang]}</RahhalText>
            <RahhalText lang={lang} size="xs" color={Colors.goldLight}>{spot.category[lang]}</RahhalText>
            <View style={[styles.metricWrap, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              <InlineMetric Icon={MapPin} lang={lang}>{distance[lang]}</InlineMetric>
              <InlineMetric Icon={Clock} lang={lang}>{timeAvailable[lang]}</InlineMetric>
            </View>
          </View>
        </View>

        <View style={styles.goalAlignRow}>
          <Target size={14} color={Colors.emeraldLight} strokeWidth={1.8} />
          <RahhalText lang={lang} size="xs" color={Colors.emeraldLight} style={{ flex: 1 }}>
            {goalAlignment[lang]}
          </RahhalText>
        </View>

        <View style={{ gap: Spacing.px2, marginTop: Spacing.px2 }}>
          <Pressable onPress={acceptBell} style={[styles.bellActionPrimary]}>
            <RahhalText lang={lang} size="base" weight="bold" color={Colors.textInverse}>{t('bellAdd')}</RahhalText>
          </Pressable>
          <Pressable onPress={dismissBell} style={styles.bellActionGhost}>
            <RahhalText lang={lang} size="base" color={Colors.textSecondary}>{t('bellSkip')}</RahhalText>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

function DynamicAdaptOverlay() {
  const lang = useAppStore((s) => s.lang);
  const adaptEvent = useAppStore((s) => s.adaptEvent);
  const acceptAdapt = useAppStore((s) => s.acceptAdapt);
  const dismissAdapt = useAppStore((s) => s.dismissAdapt);
  const { t, dir } = useTranslation(lang);

  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 20, stiffness: 200 }),
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [scale, opacity]);

  if (!adaptEvent) return null;

  const impactItems: Array<{ Icon: LucideIcon; label: string; value: string }> = [
    { Icon: Clock, label: t('adaptTimeDelta'), value: adaptEvent.timeDelta[lang] },
    { Icon: CircleDollarSign, label: t('adaptCostDelta'), value: adaptEvent.costDelta[lang] },
    { Icon: Route, label: t('adaptDistDelta'), value: adaptEvent.distanceDelta[lang] },
  ];

  return (
    <Modal transparent animationType="none" onRequestClose={dismissAdapt}>
      <Pressable style={styles.adaptBackdrop} onPress={dismissAdapt}>
        <Animated.View style={[styles.adaptCard, { transform: [{ scale }], opacity }]}>
          <View style={styles.adaptAmberBar} />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: Spacing.px5, gap: Spacing.px4 }}>
            <View style={[styles.adaptTitleRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              <View style={styles.adaptIconWrap}>
                <TriangleAlert size={22} color={Colors.goldLight} strokeWidth={1.8} />
              </View>
              <View style={{ flex: 1 }}>
                <RahhalText lang={lang} size="base" weight="bold" color={Colors.goldLight}>{t('adaptTitle')}</RahhalText>
                <RahhalText lang={lang} size="xs" color={Colors.gold}>{adaptEvent.trigger[lang]}</RahhalText>
              </View>
            </View>

            <RahhalText lang={lang} size="xs" color={Colors.goldLight} style={{ fontStyle: 'italic' }}>
              {t('adaptBrand')}
            </RahhalText>

            <View>
              <RahhalText lang={lang} size="xs" weight="bold" color={Colors.textMuted} style={{ marginBottom: Spacing.px2 }}>
                {t('adaptWhat')}
              </RahhalText>
              <View style={styles.adaptDescription}>
                <RahhalText lang={lang} size="sm" color={Colors.goldLight}>{adaptEvent.description[lang]}</RahhalText>
              </View>
            </View>

            <View>
              <RahhalText lang={lang} size="xs" weight="bold" color={Colors.textMuted} style={{ marginBottom: Spacing.px2 }}>
                {t('adaptSuggested')}
              </RahhalText>
              <View style={[styles.adaptAltCard, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                <RahhalImage uri={adaptEvent.alternative.image} style={styles.adaptAltImg} fallbackLabel={adaptEvent.alternative.name[lang]} />
                <View style={{ flex: 1, gap: 4 }}>
                  <RahhalText lang={lang} size="sm" weight="bold" numberOfLines={1}>{adaptEvent.alternative.name[lang]}</RahhalText>
                  <RahhalText lang={lang} size="xs" color={Colors.goldLight}>{adaptEvent.alternative.category[lang]}</RahhalText>
                  <View style={[styles.metricWrap, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    <InlineMetric Icon={Clock} lang={lang}>{adaptEvent.alternative.arrivalTime}</InlineMetric>
                    <InlineMetric Icon={CircleDollarSign} lang={lang}>{adaptEvent.alternative.cost[lang]}</InlineMetric>
                  </View>
                </View>
              </View>
            </View>

            <View style={[styles.impactGrid, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              {impactItems.map(({ Icon, label, value }) => (
                <View key={label} style={styles.impactCell}>
                  <Icon size={18} color={Colors.goldLight} strokeWidth={1.8} />
                  <RahhalText lang={lang} size="sm" weight="bold" color={Colors.goldLight} textAlign="center">{value}</RahhalText>
                  <RahhalText lang={lang} size="xs" color={Colors.textMuted} textAlign="center">{label}</RahhalText>
                </View>
              ))}
            </View>

            <View style={styles.goalAlignRow}>
              <Target size={14} color={Colors.emeraldLight} strokeWidth={1.8} />
              <RahhalText lang={lang} size="xs" color={Colors.emeraldLight} style={{ flex: 1 }}>
                {adaptEvent.goalAlignment[lang]}
              </RahhalText>
            </View>

            <View style={{ gap: Spacing.px2 }}>
              <Pressable onPress={acceptAdapt} style={styles.adaptAcceptBtn}>
                <RahhalText lang={lang} size="base" weight="bold" color={Colors.textInverse}>{t('adaptAccept')}</RahhalText>
              </Pressable>
              <Pressable onPress={dismissAdapt} style={styles.adaptKeepBtn}>
                <RahhalText lang={lang} size="base" color={Colors.textSecondary}>{t('adaptKeep')}</RahhalText>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.inkDeep },
  content: { padding: Spacing.px4, paddingBottom: Spacing.px10, gap: Spacing.px4 },

  statusBar: { justifyContent: 'space-between', alignItems: 'center' },
  activeBadge: {
    alignItems: 'center', gap: Spacing.px2,
    paddingHorizontal: Spacing.px3, paddingVertical: Spacing.px2,
    backgroundColor: Colors.goldSurface,
    borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.goldBorder,
  },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.goldLight },

  progressTrack: { height: 3, backgroundColor: Colors.inkLight, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.goldLight, borderRadius: Radius.full },

  mapCanvas: {
    height: 180,
    backgroundColor: '#171814',
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.gold + '30',
    overflow: 'hidden',
    position: 'relative',
  },
  mapPinButton: {
    position: 'absolute',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopMarker: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 1.5, alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.goldLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  stopMarkerNum: { fontSize: 9, fontFamily: 'Inter_700Bold' },
  locationWrap: {
    position: 'absolute', width: 24, height: 24,
    marginLeft: -12, marginTop: -12,
    alignItems: 'center', justifyContent: 'center',
  },
  locationPulse: {
    position: 'absolute', width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.goldLight + '40',
  },
  locationDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.goldLight },
  mapLabel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.inkDeep + 'DD',
    paddingVertical: Spacing.px2, paddingHorizontal: Spacing.px3,
    gap: 2,
  },

  stopsPanel: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px4,
    gap: Spacing.px3,
  },
  stopRow: { alignItems: 'center', gap: Spacing.px3 },
  nextStopCard: {
    borderRadius: Radius.xl,
    padding: Spacing.px2,
    backgroundColor: Colors.inkLight + '55',
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  stopThumb: { width: 52, height: 52, borderRadius: Radius.md },
  stopThumbSm: { width: 42, height: 42, borderRadius: Radius.md, opacity: 0.65 },
  doneBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.px3, paddingVertical: Spacing.px2,
    borderRadius: Radius.xl, minHeight: 44,
  },
  divider: { height: 1, backgroundColor: Colors.inkBorder },
  doneState: { alignItems: 'center', paddingVertical: Spacing.px4, gap: Spacing.px3 },
  doneIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.goldSurface,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },

  bellHistoryRow: {
    alignItems: 'center', gap: Spacing.px2,
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.inkBorder,
    paddingHorizontal: Spacing.px4, paddingVertical: Spacing.px3,
  },
  bellAccepted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.goldSurface,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.px2,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  nextDetailsBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(23,24,20,0.72)',
  },
  nextDetailsCard: {
    backgroundColor: Colors.inkBase,
    borderTopLeftRadius: Radius.xxxl,
    borderTopRightRadius: Radius.xxxl,
    borderWidth: 1,
    borderColor: Colors.gold + '33',
    padding: Spacing.px5,
    gap: Spacing.px4,
  },
  nextDetailsHeader: {
    alignItems: 'center',
    gap: Spacing.px3,
  },
  nextDetailsImg: {
    width: 68,
    height: 68,
    borderRadius: Radius.lg,
  },
  nextDetailsMetrics: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.px3,
    padding: Spacing.px3,
    borderRadius: Radius.xl,
    backgroundColor: Colors.inkMid,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  nextDetailsClose: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.xl,
    backgroundColor: Colors.duneGold,
  },

  inlineMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricWrap: {
    gap: Spacing.px3,
    flexWrap: 'wrap',
    alignItems: 'center',
  },

  bellBackdrop: {
    position: 'absolute', inset: 0,
    justifyContent: 'flex-end',
    zIndex: 999,
  },
  bellSheet: {
    backgroundColor: Colors.inkBase,
    borderTopLeftRadius: Radius.xxxl,
    borderTopRightRadius: Radius.xxxl,
    borderWidth: 1,
    borderColor: Colors.gold + '44',
    padding: Spacing.px5,
    gap: Spacing.px3,
  },
  bellSlogan: { fontStyle: 'italic', textAlign: 'center', marginBottom: Spacing.px1 },
  bellHeader: { alignItems: 'center', gap: Spacing.px3 },
  bellIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.goldSurface,
    borderWidth: 1, borderColor: Colors.goldBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  bellSpotCard: {
    flexDirection: 'row', gap: Spacing.px3,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.xl, borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px3,
    alignItems: 'center',
  },
  bellSpotImg: { width: 64, height: 64, borderRadius: Radius.lg },
  goalAlignRow: {
    flexDirection: 'row', gap: Spacing.px2, alignItems: 'center',
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.emerald + '44',
    padding: Spacing.px3,
  },
  bellActionPrimary: {
    backgroundColor: Colors.gold,
    height: 52, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.gold,
  },
  bellActionGhost: {
    height: 52, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.inkBorder,
  },

  adaptBackdrop: {
    flex: 1, backgroundColor: 'rgba(23,24,20,0.88)',
    alignItems: 'center', justifyContent: 'center',
    padding: Spacing.px4,
  },
  adaptCard: {
    width: '100%', maxWidth: 400,
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xxxl,
    borderWidth: 1, borderColor: Colors.goldBorder,
    maxHeight: '85%',
    overflow: 'hidden',
    ...Shadow.gold,
  },
  adaptAmberBar: { height: 4, backgroundColor: Colors.goldLight },
  adaptTitleRow: { alignItems: 'center', gap: Spacing.px3 },
  adaptIconWrap: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.goldSurface,
    borderWidth: 1, borderColor: Colors.goldBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  adaptDescription: {
    backgroundColor: Colors.goldSurface,
    borderRadius: Radius.xl, borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: Spacing.px3,
  },
  adaptAltCard: {
    gap: Spacing.px3,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.xl, borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px3, alignItems: 'center',
  },
  adaptAltImg: { width: 64, height: 64, borderRadius: Radius.lg },
  impactGrid: { gap: Spacing.px3 },
  impactCell: {
    flex: 1, alignItems: 'center', gap: 4,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.xl, borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px3,
  },
  adaptAcceptBtn: {
    height: 52, backgroundColor: Colors.gold,
    borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.gold,
  },
  adaptKeepBtn: {
    height: 52, borderRadius: Radius.xl,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.inkBorder,
  },
  goToTripsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.duneGold,
    paddingHorizontal: Spacing.px5,
    paddingVertical: Spacing.px3,
    borderRadius: Radius.lg,
    marginTop: 8,
    ...Shadow.gold,
  },
  altBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: Radius.md,
  },
  trafficAlertBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.px4,
  },
  trafficAlertCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#1C1D18',
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.35)',
    overflow: 'hidden',
    ...Shadow.lg,
  },
  trafficAmberHeader: {
    height: 4,
    backgroundColor: '#F59E0B',
  },
  trafficHeaderRow: {
    alignItems: 'center',
    gap: Spacing.px3,
  },
  trafficIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245,158,11,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trafficBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.duneGold,
    paddingVertical: 14,
    borderRadius: Radius.xl,
    ...Shadow.gold,
  },
  trafficBtnSecondary: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
});
