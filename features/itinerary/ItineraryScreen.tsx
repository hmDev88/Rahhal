// Legacy screen: the runtime Itinerary route lives in app/(tabs)/itinerary.tsx.
// ============================================================
// RAHHAL | رحّال — Itinerary Screen
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  Image,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import {
  MapPin,
  Clock,
  Wallet,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Clock3,
  Trash2,
  Play,
  Navigation,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing, Radius, Typography, Shadow, HIT_SLOP } from '../../constants/tokens';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import type { Stop, Language } from '../../types';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_IMAGE_H = 180;
const LINE_COLOR = Colors.duneGold + '33';

// ============================================================
// Collapsible Reason component
// ============================================================
function CollapsibleReason({
  reason,
  t,
  fontBold,
  fontRegular,
  isRTL,
}: {
  reason: string;
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <View style={reasonStyles.container}>
      <Pressable
        style={[reasonStyles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        onPress={() => setOpen((v) => !v)}
        hitSlop={HIT_SLOP}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <CheckCircle2 size={14} color={Colors.duneGold} />
        <Text style={[reasonStyles.headerText, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('itineraryWhyFits')}
        </Text>
        <View style={reasonStyles.chevronWrap}>
          {open
            ? <ChevronUp   size={14} color={Colors.textMuted} />
            : <ChevronDown size={14} color={Colors.textMuted} />}
        </View>
      </Pressable>
      {open && (
        <Text
          style={[
            reasonStyles.body,
            { fontFamily: fontRegular, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {reason}
        </Text>
      )}
    </View>
  );
}

const reasonStyles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(216,192,157,0.10)',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.duneGold + '44',
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: Spacing.px3,
    paddingVertical: Spacing.px2,
    alignItems: 'center',
    gap: Spacing.px2,
    minHeight: 44,
  },
  headerText: {
    fontSize: Typography.size.xs,
    color: Colors.duneGold,
    fontWeight: Typography.weight.semibold,
    flex: 1,
  },
  chevronWrap: {
    marginStart: 'auto' as unknown as number,
  },
  body: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
    lineHeight: Typography.size.xs * Typography.leading.relaxed,
    paddingHorizontal: Spacing.px3,
    paddingBottom: Spacing.px3,
  },
});

// ============================================================
// Stop Card
// ============================================================
function StopCard({
  stop,
  index,
  total,
  onRemove,
  t,
  fontBold,
  fontRegular,
  isRTL,
  lang,
}: {
  stop: Stop;
  index: number;
  total: number;
  onRemove: (id: string) => void;
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
  lang: Language;
}) {
  const isLast = index === total - 1;

  return (
    <View style={cardStyles.wrapper}>
      {/* Left column: number + line */}
      <View style={cardStyles.leftCol}>
        <View style={cardStyles.numberCircle}>
          <Text style={[cardStyles.numberText, { fontFamily: fontBold }]}>{index + 1}</Text>
        </View>
        {!isLast && <View style={cardStyles.connectorLine} />}
      </View>

      {/* Right column: card */}
      <View style={cardStyles.rightCol}>
        {/* Image */}
        <View style={cardStyles.imageWrap}>
          <Image
            source={{ uri: stop.image }}
            style={cardStyles.image}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
          {/* Arrival badge */}
          <View style={[cardStyles.arrivalBadge, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Clock size={11} color={Colors.inkDeep} />
            <Text style={[cardStyles.arrivalText, { fontFamily: fontBold }]}>{stop.arrivalTime}</Text>
          </View>
          {/* Verified badge */}
          {stop.isVerified && (
            <View style={cardStyles.verifiedBadge}>
              <CheckCircle2 size={12} color={Colors.duneGold} />
              <Text style={[cardStyles.verifiedText, { fontFamily: fontRegular }]}>
                {t('itineraryVerified')}
              </Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={cardStyles.content}>
          {/* Category */}
          <Text style={[cardStyles.category, { fontFamily: fontRegular, textAlign: isRTL ? 'right' : 'left' }]}>
            {stop.category[lang]}
          </Text>

          {/* Name */}
          <Text
            style={[cardStyles.name, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]}
            numberOfLines={2}
          >
            {stop.name[lang]}
          </Text>

          {/* Meta row */}
          <View style={[cardStyles.metaRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={[cardStyles.metaItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Clock size={12} color={Colors.textMuted} />
              <Text style={[cardStyles.metaText, { fontFamily: fontRegular }]}>{stop.duration[lang]}</Text>
            </View>
            <View style={cardStyles.metaDivider} />
            <View style={[cardStyles.metaItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Wallet size={12} color={Colors.textMuted} />
              <Text style={[cardStyles.metaText, { fontFamily: fontRegular }]}>{stop.cost[lang]}</Text>
            </View>
          </View>

          {/* Collapsible reason */}
          <CollapsibleReason
            reason={stop.reason[lang]}
            t={t}
            fontBold={fontBold}
            fontRegular={fontRegular}
            isRTL={isRTL}
          />

          {/* Action row */}
          <View style={[cardStyles.actionRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Pressable
              style={cardStyles.actionBtn}
              onPress={() => {}}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
            >
              <RefreshCw size={14} color={Colors.textSecondary} />
              <Text style={[cardStyles.actionText, { fontFamily: fontRegular }]}>{t('itineraryReplace')}</Text>
            </Pressable>
            <Pressable
              style={cardStyles.actionBtn}
              onPress={() => {}}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
            >
              <Clock3 size={14} color={Colors.textSecondary} />
              <Text style={[cardStyles.actionText, { fontFamily: fontRegular }]}>{t('itineraryRetime')}</Text>
            </Pressable>
            <Pressable
              style={[cardStyles.actionBtn, cardStyles.removeBtn]}
              onPress={() => onRemove(stop.id)}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
            >
              <Trash2 size={14} color={Colors.amber} />
              <Text style={[cardStyles.actionText, { fontFamily: fontRegular, color: Colors.amber }]}>
                {t('itineraryRemove')}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Travel to next */}
        {!isLast && stop.travelToNext && (
          <View style={[cardStyles.travelToNext, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Navigation size={12} color={Colors.textMuted} />
            <Text style={[cardStyles.travelToNextText, { fontFamily: fontRegular }]}>
              {t('itineraryTravelTo')} {stop.travelToNext[lang]}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    marginBottom: Spacing.px2,
  },
  leftCol: {
    width: 40,
    alignItems: 'center',
    paddingTop: 4,
  },
  numberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.duneGold,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.gold,
  },
  numberText: {
    fontSize: Typography.size.sm,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
  connectorLine: {
    flex: 1,
    width: 2,
    backgroundColor: LINE_COLOR,
    marginTop: 4,
    marginBottom: -Spacing.px2,
  },
  rightCol: {
    flex: 1,
    marginStart: Spacing.px3,
    marginBottom: Spacing.px5,
  },
  imageWrap: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    height: CARD_IMAGE_H,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: CARD_IMAGE_H,
  },
  arrivalBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: Colors.duneGold,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    gap: 4,
  },
  arrivalText: {
    fontSize: Typography.size.xs,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
    opacity: 0.9,
  },
  verifiedText: {
    fontSize: Typography.size.xs,
    color: Colors.duneGold,
  },
  content: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.md,
    borderTopStartRadius: 0,
    borderTopEndRadius: 0,
    padding: Spacing.px4,
    gap: Spacing.px3,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: Colors.inkBorder,
  },
  category: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: Typography.size.md,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
    lineHeight: Typography.size.md * Typography.leading.snug,
  },
  metaRow: {
    alignItems: 'center',
    gap: Spacing.px3,
  },
  metaItem: {
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  metaDivider: {
    width: 1,
    height: 12,
    backgroundColor: Colors.inkBorder,
  },
  actionRow: {
    gap: Spacing.px2,
    borderTopWidth: 1,
    borderTopColor: Colors.inkBorder,
    paddingTop: Spacing.px3,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 44,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  removeBtn: {
    borderColor: Colors.amberBorder,
    backgroundColor: Colors.amberSurface,
  },
  actionText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.weight.medium,
  },
  travelToNext: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.px2,
    paddingHorizontal: Spacing.px3,
    marginTop: Spacing.px2,
  },
  travelToNextText: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
  },
});

// ============================================================
// Empty State
// ============================================================
function EmptyState({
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
  return (
    <View style={emptyStyles.container}>
      <AlertCircle size={48} color={Colors.textMuted} />
      <Text style={[emptyStyles.title, { fontFamily: fontBold, textAlign: 'center' }]}>
        {t('itineraryEmpty')}
      </Text>
      <Text style={[emptyStyles.sub, { fontFamily: fontRegular, textAlign: 'center' }]}>
        {t('itineraryEmptySub')}
      </Text>
      <Pressable
        style={emptyStyles.cta}
        onPress={() => router.replace('/')}
        accessibilityRole="button"
      >
        <Text style={[emptyStyles.ctaText, { fontFamily: fontBold }]}>
          {isRTL ? 'ابدأ التخطيط' : 'Start Planning'}
        </Text>
      </Pressable>
    </View>
  );
}

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px4,
    paddingHorizontal: Spacing.px8,
    paddingVertical: Spacing.px16,
  },
  title: {
    fontSize: Typography.size.lg,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
  },
  sub: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.size.sm * Typography.leading.relaxed,
  },
  cta: {
    backgroundColor: Colors.duneGold,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.px6,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.gold,
  },
  ctaText: {
    fontSize: Typography.size.base,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
});

// ============================================================
// Main Screen
// ============================================================
export function ItineraryScreen() {
  const { lang, stops, removeStop, setCompanionActive, itinerary } = useAppStore();
  const { t, dir } = useTranslation(lang as Language);
  const insets = useSafeAreaInsets();
  const renderedStops = itinerary?.stops.length ? itinerary.stops : stops;

  const isRTL     = dir === 'rtl';
  const fontBold    = isRTL ? 'NotoSansArabic_700Bold' : 'Inter_700Bold';
  const fontRegular = isRTL ? 'NotoSansArabic_400Regular' : 'Inter_400Regular';

  const handleStartTrip = useCallback(() => {
    setCompanionActive(true);
    router.push('/companion');
  }, [setCompanionActive]);

  const handleRemove = useCallback((id: string) => {
    removeStop(id);
  }, [removeStop]);

  const renderStop = useCallback(
    ({ item, index }: { item: Stop; index: number }) => (
      <StopCard
        stop={item}
        index={index}
        total={renderedStops.length}
        onRemove={handleRemove}
        t={t}
        fontBold={fontBold}
        fontRegular={fontRegular}
        isRTL={isRTL}
        lang={lang as Language}
      />
    ),
    [renderedStops.length, handleRemove, t, fontBold, fontRegular, isRTL, lang],
  );

  const ListHeader = (
    <View>
      {/* Screen Header */}
      <View style={[styles.screenHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.screenTitle, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('itineraryTitle')}
          </Text>
          <View style={[styles.headerMeta, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={[styles.metaBadge, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <MapPin size={12} color={Colors.duneGold} />
                <Text style={[styles.metaBadgeText, { fontFamily: fontRegular }]}>
                {t('itineraryStops', { n: String(renderedStops.length) })}
              </Text>
            </View>
            {itinerary?.totalDuration && (
              <View style={[styles.metaBadge, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Clock size={12} color={Colors.textMuted} />
                <Text style={[styles.metaBadgeText, { fontFamily: fontRegular }]}>
                  {itinerary.totalDuration[lang as Language]}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Start Trip Button */}
      {renderedStops.length > 0 && (
        <Pressable
          style={[styles.startBtn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
          onPress={handleStartTrip}
          accessibilityRole="button"
        >
          <Play size={18} color={Colors.inkDeep} fill={Colors.inkDeep} />
          <Text style={[styles.startBtnText, { fontFamily: fontBold }]}>{t('itineraryStartTrip')}</Text>
        </Pressable>
      )}

      <Text style={[styles.stopsHeading, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]}>
        {isRTL ? 'محطاتك' : 'Your Stops'}
      </Text>
    </View>
  );

  if (renderedStops.length === 0) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.inkDeep} />
        <EmptyState t={t} fontBold={fontBold} fontRegular={fontRegular} isRTL={isRTL} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.inkDeep} />
      <FlatList<Stop>
        data={renderedStops}
        keyExtractor={(item) => item.id}
        renderItem={renderStop}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom + Spacing.px16, Spacing.px16) },
        ]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.inkDeep,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 0,
  },
  listContent: {
    paddingHorizontal: Spacing.px4,
    paddingTop: Spacing.px4,
  },
  screenHeader: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.px4,
    gap: Spacing.px3,
  },
  headerLeft: {
    flex: 1,
    gap: Spacing.px2,
  },
  screenTitle: {
    fontSize: Typography.size.xxl,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
  },
  headerMeta: {
    gap: Spacing.px2,
    flexWrap: 'wrap',
  },
  metaBadge: {
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.px3,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  metaBadgeText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  startBtn: {
    backgroundColor: Colors.duneGold,
    borderRadius: Radius.lg,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    marginBottom: Spacing.px5,
    ...Shadow.gold,
  },
  startBtnText: {
    fontSize: Typography.size.base,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
  stopsHeading: {
    fontSize: Typography.size.base,
    color: Colors.textSecondary,
    fontWeight: Typography.weight.semibold,
    marginBottom: Spacing.px3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
