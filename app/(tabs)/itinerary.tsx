// ============================================================
// RAHHAL | Itinerary Tab Screen
// ============================================================

import React, { useState } from 'react';
import {
  View, FlatList, Pressable, StyleSheet, Text, Modal, ScrollView, Linking,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Navigation2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Trash2,
  Clock,
  ArrowDown,
  Lightbulb,
  CircleDollarSign,
  Map as MapIcon,
  MapPin,
} from 'lucide-react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import { Colors, Spacing, Radius, Typography, Shadow, HIT_SLOP } from '../../constants/tokens';
import { RahhalText, EmptyState } from '../../components/ui';
import { EnvironmentalTexture } from '../../components/DesertEnvironment';
import { RahhalImage } from '../../components/RahhalImage';
import { MOCK_ADAPT_EVENT, MOCK_SMART_BELL, STOPS_ALULA, STOPS_DIRIYAH } from '../../data/mockData';
import type { Stop } from '../../types';

function WhyFitsRow({ reason, lang }: { reason: { ar: string; en: string }; lang: 'ar' | 'en' }) {
  const { t, dir } = useTranslation(lang);
  const [open, setOpen] = useState(false);
  const Icon = open ? ChevronUp : ChevronDown;

  return (
    <View>
      <Pressable
        onPress={() => setOpen((p) => !p)}
        style={[styles.reasonToggle, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Lightbulb size={14} color={Colors.duneGold} strokeWidth={1.8} />
        <RahhalText lang={lang} size="xs" weight="semibold" color={Colors.duneGold} style={{ flex: 1 }}>
          {t('itineraryWhyFits')}
        </RahhalText>
        <Icon size={14} color={Colors.textMuted} />
      </Pressable>
      {open && (
        <View style={styles.reasonBody}>
          <RahhalText lang={lang} size="xs" color={Colors.textSecondary}>
            {reason[lang]}
          </RahhalText>
        </View>
      )}
    </View>
  );
}

function MetaItem({
  Icon,
  children,
  lang,
}: {
  Icon: typeof Clock;
  children: React.ReactNode;
  lang: 'ar' | 'en';
}) {
  return (
    <View style={styles.metaItem}>
      <Icon size={12} color={Colors.textMuted} strokeWidth={1.8} />
      <RahhalText lang={lang} size="xs" color={Colors.textMuted}>{children}</RahhalText>
    </View>
  );
}

type ItinerarySheet =
  | { type: 'replace'; stop: Stop }
  | { type: 'retime'; stop: Stop }
  | { type: 'delete'; stop: Stop }
  | null;

const DURATION_OPTIONS = [30, 45, 60, 90, 120, 180];

function toArabicDigits(value: string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return value.replace(/\d/g, (digit) => digits[Number(digit)]);
}

function getDurationMinutes(stop: Stop): number {
  const match = stop.duration.en.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 60;
  const amount = Number(match[1]);
  return /hr|hour/i.test(stop.duration.en) ? Math.round(amount * 60) : Math.round(amount);
}

function formatDuration(minutes: number): { ar: string; en: string } {
  if (minutes < 60) {
    return { ar: `${toArabicDigits(String(minutes))} دقيقة`, en: `${minutes} min` };
  }
  const hours = minutes / 60;
  const label = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return { ar: `${toArabicDigits(label)} ساعة`, en: `${label} ${hours === 1 ? 'hr' : 'hrs'}` };
}

function getReplacementOptions(target: Stop, currentStops: Stop[]): Stop[] {
  const currentIds = new Set(currentStops.map((stop) => stop.id));
  const seen = new Set<string>();
  const pool = [
    MOCK_ADAPT_EVENT.alternative,
    MOCK_SMART_BELL.spot,
    ...STOPS_ALULA,
    ...STOPS_DIRIYAH,
  ];
  return pool.filter((candidate) => {
    if (candidate.id === target.id || currentIds.has(candidate.id) || seen.has(candidate.id)) return false;
    seen.add(candidate.id);
    return true;
  });
}

function StopCard({
  stop, index, total, lang,
  onReplace,
  onRetime,
  onRemove,
}: {
  stop: Stop; index: number; total: number; lang: 'ar' | 'en';
  onReplace: () => void;
  onRetime: () => void;
  onRemove: () => void;
}) {
  const { t, dir } = useTranslation(lang);

  return (
    <View style={styles.stopRow}>
      <View style={styles.stopNumberCol}>
        <View style={styles.stopNumber}>
          <Text style={styles.stopNumberText}>{index + 1}</Text>
        </View>
        {index < total - 1 && <View style={styles.connector} />}
      </View>

      <View style={styles.stopCardWrap}>
        <View style={styles.stopCard}>
          <RahhalImage uri={stop.image} style={styles.stopImg} fallbackLabel={stop.name[lang]} />

          <View style={[styles.timeBadge, dir === 'rtl' ? { right: Spacing.px2 } : { left: Spacing.px2 }]}>
            <RahhalText size="xs" weight="bold" color={Colors.duneGold}>{stop.arrivalTime}</RahhalText>
          </View>

          <View style={styles.stopContent}>
            <RahhalText lang={lang} size="xs" color={Colors.duneGold}>{stop.category[lang]}</RahhalText>
            <RahhalText lang={lang} size="base" weight="bold" numberOfLines={2}>{stop.name[lang]}</RahhalText>
            <View style={[styles.metaRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              <MetaItem Icon={Clock} lang={lang}>{stop.duration[lang]}</MetaItem>
              <MetaItem Icon={CircleDollarSign} lang={lang}>{stop.cost[lang]}</MetaItem>
              {stop.isVerified && (
                <View style={styles.verifiedBadge}>
                  <RahhalText size="xs" color={Colors.emeraldLight} weight="semibold">{t('itineraryVerified')}</RahhalText>
                </View>
              )}
            </View>
          </View>

          <WhyFitsRow reason={stop.reason} lang={lang} />

          <View style={[styles.actionRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            {[
              { 
                icon: MapPin, 
                label: t('itineraryMap' as any) || (lang === 'ar' ? 'الخريطة' : 'Map'), 
                onPress: () => {
                  if (stop.latitude && stop.longitude) {
                    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${stop.latitude},${stop.longitude}`);
                  } else {
                    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.name.en)}`);
                  }
                }, 
                color: Colors.emeraldLight 
              },
              { icon: RefreshCw, label: t('itineraryReplace'), onPress: onReplace, color: Colors.duneGold },
              { icon: Clock,     label: t('itineraryRetime'),  onPress: onRetime, color: Colors.sand },
              { icon: Trash2,    label: t('itineraryRemove'),  onPress: onRemove, color: '#D86A5E' },
            ].map(({ icon: Icon, label, onPress, color }) => (
              <Pressable
                key={label}
                onPress={onPress}
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    opacity: pressed ? 0.72 : 1,
                    backgroundColor: pressed ? Colors.inkLight : Colors.transparent,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={label}
                hitSlop={HIT_SLOP}
              >
                <Icon size={16} color={color} strokeWidth={2} />
                <RahhalText lang={lang} size="xs" weight="semibold" color={color}>{label}</RahhalText>
              </Pressable>
            ))}
          </View>
        </View>

        {index < total - 1 && stop.travelToNext && (
          <View style={[styles.travelRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <ArrowDown size={12} color={Colors.textMuted} />
            <RahhalText lang={lang} size="xs" color={Colors.textMuted}>
              {t('itineraryTravelTo')} {stop.travelToNext[lang]}
            </RahhalText>
          </View>
        )}
      </View>
    </View>
  );
}

export default function ItineraryScreen() {
  const lang = useAppStore((s) => s.lang);
  const stops = useAppStore((s) => s.stops);
  const itinerary = useAppStore((s) => s.itinerary);
  const removeStop = useAppStore((s) => s.removeStop);
  const replaceStop = useAppStore((s) => s.replaceStop);
  const setCompanionActive = useAppStore((s) => s.setCompanionActive);
  const setCurrentStopIndex = useAppStore((s) => s.setCurrentStopIndex);
  const { t, dir } = useTranslation(lang);
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<ItinerarySheet>(null);
  const [selectedDuration, setSelectedDuration] = useState(60);
  const renderedStops = itinerary?.stops.length ? itinerary.stops : stops;

  const handleStartTrip = () => {
    setCompanionActive(true);
    setCurrentStopIndex(0);
    router.navigate('/(tabs)/companion');
  };

  const openRetime = (stop: Stop) => {
    setSelectedDuration(getDurationMinutes(stop));
    setSheet({ type: 'retime', stop });
  };

  const closeSheet = () => setSheet(null);

  const confirmReplacement = (replacement: Stop) => {
    if (!sheet || sheet.type !== 'replace') return;
    replaceStop(sheet.stop.id, {
      ...replacement,
      id: `${replacement.id}-for-${sheet.stop.id}`,
      arrivalTime: sheet.stop.arrivalTime,
      travelToNext: sheet.stop.travelToNext,
    });
    closeSheet();
  };

  const confirmRetime = () => {
    if (!sheet || sheet.type !== 'retime') return;
    replaceStop(sheet.stop.id, {
      ...sheet.stop,
      duration: formatDuration(selectedDuration),
    });
    closeSheet();
  };

  const confirmDelete = () => {
    if (!sheet || sheet.type !== 'delete') return;
    removeStop(sheet.stop.id);
    closeSheet();
  };

  if (!renderedStops.length) {
    return (
      <View style={styles.screen}>
        <EnvironmentalTexture />
        <EmptyState
          icon={<MapIcon size={30} color={Colors.duneGold} strokeWidth={1.8} />}
          title={t('itineraryEmpty')}
          subtitle={t('itineraryEmptySub')}
          action={{ label: t('navPlan'), onPress: () => router.push('/(tabs)/plan') }}
          lang={lang}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <EnvironmentalTexture />
      <FlatList
        data={renderedStops}
        keyExtractor={(s) => s.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom + Spacing.px16, Spacing.px16) },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={[styles.header, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              <View style={{ flex: 1 }}>
                <RahhalText lang={lang} size="xl" weight="black">{t('itineraryTitle')}</RahhalText>
                <View style={[styles.metaLine, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                  <RahhalText lang={lang} size="sm" color={Colors.duneGold}>
                    {t('itineraryStops', { n: renderedStops.length })}
                  </RahhalText>
                  {itinerary && (
                    <>
                      <View style={styles.metaSeparator} />
                      <RahhalText lang={lang} size="sm" color={Colors.textMuted}>
                        {itinerary.totalDuration[lang]}
                      </RahhalText>
                    </>
                  )}
                </View>
              </View>
              <Pressable onPress={handleStartTrip} style={styles.startBtn}>
                <Navigation2 size={16} color={Colors.inkBase} />
                <RahhalText lang={lang} size="sm" weight="bold" color={Colors.inkBase}>
                  {t('itineraryStartTrip')}
                </RahhalText>
              </Pressable>
            </View>

            {itinerary && (
              <View style={[styles.cityChip, { alignSelf: dir === 'rtl' ? 'flex-end' : 'flex-start' }]}>
                <MapPin size={14} color={Colors.sand} strokeWidth={1.8} />
                <RahhalText lang={lang} size="sm" color={Colors.sand}>
                  {itinerary.city[lang]}
                </RahhalText>
              </View>
            )}
          </View>
        }
        renderItem={({ item, index }) => (
          <StopCard
            stop={item}
            index={index}
            total={renderedStops.length}
            lang={lang}
            onReplace={() => setSheet({ type: 'replace', stop: item })}
            onRetime={() => openRetime(item)}
            onRemove={() => setSheet({ type: 'delete', stop: item })}
          />
        )}
      />

      <Modal
        transparent
        animationType="fade"
        visible={sheet !== null}
        onRequestClose={closeSheet}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={closeSheet} />
          {sheet && (
            <View style={styles.sheetCard}>
              {sheet.type === 'replace' && (
                <>
                  <RahhalText lang={lang} size="base" weight="bold" color={Colors.duneGold} textAlign="center">
                    {t('replaceSheetTitle')}
                  </RahhalText>
                  <RahhalText lang={lang} size="sm" color={Colors.textSecondary} textAlign="center">
                    {t('replaceSheetSub', { stop: sheet.stop.name[lang] })}
                  </RahhalText>
                  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetOptionList}>
                    {getReplacementOptions(sheet.stop, renderedStops).map((candidate) => (
                      <Pressable
                        key={candidate.id}
                        onPress={() => confirmReplacement(candidate)}
                        style={({ pressed }) => [
                          styles.replacementOption,
                          {
                            flexDirection: dir === 'rtl' ? 'row-reverse' : 'row',
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={candidate.name[lang]}
                        hitSlop={HIT_SLOP}
                      >
                        <RahhalImage uri={candidate.image} style={styles.sheetThumb} fallbackLabel={candidate.name[lang]} />
                        <View style={{ flex: 1, gap: 3 }}>
                          <RahhalText lang={lang} size="sm" weight="bold" numberOfLines={1}>
                            {candidate.name[lang]}
                          </RahhalText>
                          <RahhalText lang={lang} size="xs" color={Colors.duneGold} numberOfLines={1}>
                            {candidate.category[lang]}
                          </RahhalText>
                          <RahhalText lang={lang} size="xs" color={Colors.textMuted} numberOfLines={2}>
                            {candidate.reason[lang]}
                          </RahhalText>
                        </View>
                      </Pressable>
                    ))}
                  </ScrollView>
                </>
              )}

              {sheet.type === 'retime' && (
                <>
                  <RahhalText lang={lang} size="base" weight="bold" color={Colors.duneGold} textAlign="center">
                    {t('retimeSheetTitle')}
                  </RahhalText>
                  <RahhalText lang={lang} size="sm" color={Colors.textSecondary} textAlign="center">
                    {sheet.stop.name[lang]}
                  </RahhalText>
                  <View style={[styles.durationGrid, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    {DURATION_OPTIONS.map((minutes) => {
                      const selected = selectedDuration === minutes;
                      return (
                        <Pressable
                          key={minutes}
                          onPress={() => setSelectedDuration(minutes)}
                          style={({ pressed }) => [
                            styles.durationOption,
                            selected && styles.durationOptionSelected,
                            { opacity: pressed ? 0.78 : 1 },
                          ]}
                          accessibilityRole="radio"
                          accessibilityState={{ selected }}
                          hitSlop={HIT_SLOP}
                        >
                          <RahhalText lang={lang} size="sm" weight="bold" color={selected ? Colors.inkBase : Colors.textSecondary} textAlign="center">
                            {formatDuration(minutes)[lang]}
                          </RahhalText>
                        </Pressable>
                      );
                    })}
                  </View>
                  <View style={[styles.sheetActions, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    <Pressable onPress={closeSheet} style={({ pressed }) => [styles.sheetSecondaryBtn, { opacity: pressed ? 0.78 : 1 }]} accessibilityRole="button" accessibilityLabel={t('cancel')} hitSlop={HIT_SLOP}>
                      <RahhalText lang={lang} size="sm" weight="semibold" color={Colors.textSecondary}>{t('cancel')}</RahhalText>
                    </Pressable>
                    <Pressable onPress={confirmRetime} style={({ pressed }) => [styles.sheetPrimaryBtn, { opacity: pressed ? 0.84 : 1 }]} accessibilityRole="button" accessibilityLabel={t('retimeConfirm')} hitSlop={HIT_SLOP}>
                      <RahhalText lang={lang} size="sm" weight="bold" color={Colors.inkBase}>{t('retimeConfirm')}</RahhalText>
                    </Pressable>
                  </View>
                </>
              )}

              {sheet.type === 'delete' && (
                <>
                  <RahhalText lang={lang} size="base" weight="bold" color="#D86A5E" textAlign="center">
                    {t('deleteSheetTitle')}
                  </RahhalText>
                  <RahhalText lang={lang} size="sm" color={Colors.textSecondary} textAlign="center">
                    {t('deleteSheetSub', { stop: sheet.stop.name[lang] })}
                  </RahhalText>
                  <View style={[styles.sheetActions, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    <Pressable onPress={closeSheet} style={({ pressed }) => [styles.sheetSecondaryBtn, { opacity: pressed ? 0.78 : 1 }]} accessibilityRole="button" accessibilityLabel={t('cancel')} hitSlop={HIT_SLOP}>
                      <RahhalText lang={lang} size="sm" weight="semibold" color={Colors.textSecondary}>{t('cancel')}</RahhalText>
                    </Pressable>
                    <Pressable onPress={confirmDelete} style={({ pressed }) => [styles.deleteConfirmBtn, { opacity: pressed ? 0.84 : 1 }]} accessibilityRole="button" accessibilityLabel={t('deleteStopConfirm')} hitSlop={HIT_SLOP}>
                      <RahhalText lang={lang} size="sm" weight="bold" color={Colors.textPrimary}>{t('deleteStopConfirm')}</RahhalText>
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.inkDeep },
  listContent: { padding: Spacing.px4 },

  header: {
    alignItems: 'flex-start',
    gap: Spacing.px4,
    marginBottom: Spacing.px3,
  },
  metaLine: { gap: Spacing.px2, marginTop: 4, flexWrap: 'wrap', alignItems: 'center' },
  metaSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.inkBorder,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.px2,
    backgroundColor: Colors.duneGold,
    paddingHorizontal: Spacing.px4,
    paddingVertical: Spacing.px3,
    borderRadius: Radius.xl,
    minHeight: 44,
    ...Shadow.gold,
  },
  cityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.px1,
    marginBottom: Spacing.px4,
  },

  stopRow: { flexDirection: 'row', gap: Spacing.px2, marginBottom: 0 },
  stopNumberCol: { alignItems: 'center', paddingTop: Spacing.px3 },
  stopNumber: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.duneGold,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.gold,
    zIndex: 2,
  },
  stopNumberText: {
    color: Colors.textInverse,
    fontSize: Typography.size.sm,
    fontFamily: 'Inter_700Bold',
  },
  connector: {
    width: 2, flex: 1, marginTop: 4,
    backgroundColor: Colors.duneGold + '33',
    minHeight: 30,
  },

  stopCardWrap: { flex: 1, gap: Spacing.px2, paddingBottom: Spacing.px3 },
  stopCard: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    overflow: 'hidden',
  },
  stopImg: { width: '100%', height: 112 },
  timeBadge: {
    position: 'absolute',
    top: Spacing.px2,
    backgroundColor: Colors.inkDeep + 'DD',
    paddingHorizontal: Spacing.px2,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.duneGold + '44',
  },
  stopContent: { padding: Spacing.px3, gap: 3 },
  metaRow: { gap: Spacing.px2, flexWrap: 'wrap', marginTop: 2, alignItems: 'center' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedBadge: {
    backgroundColor: Colors.inkLight,
    paddingHorizontal: Spacing.px2,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.emerald + '44',
  },

  reasonToggle: {
    alignItems: 'center',
    gap: Spacing.px2,
    paddingHorizontal: Spacing.px3,
    paddingVertical: Spacing.px2,
    borderTopWidth: 1,
    borderTopColor: Colors.inkBorder,
    minHeight: 44,
  },
  reasonBody: {
    paddingHorizontal: Spacing.px3,
    paddingBottom: Spacing.px3,
    backgroundColor: Colors.goldSurface,
  },

  actionRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.inkBorder,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: Spacing.px1,
    borderRightWidth: 1,
    borderRightColor: Colors.inkBorder,
  },

  travelRow: {
    alignItems: 'center',
    gap: Spacing.px2,
    marginStart: Spacing.px4,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(23,24,20,0.72)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: Colors.inkBase,
    borderTopLeftRadius: Radius.xxxl,
    borderTopRightRadius: Radius.xxxl,
    borderWidth: 1,
    borderColor: Colors.duneGold + '33',
    padding: Spacing.px5,
    paddingBottom: Spacing.px6,
    gap: Spacing.px4,
    maxHeight: '82%',
  },
  sheetOptionList: {
    gap: Spacing.px3,
    paddingBottom: Spacing.px2,
  },
  replacementOption: {
    alignItems: 'center',
    gap: Spacing.px3,
    minHeight: 84,
    padding: Spacing.px3,
    backgroundColor: Colors.inkMid,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    borderRadius: Radius.xl,
  },
  sheetThumb: {
    width: 58,
    height: 58,
    borderRadius: Radius.lg,
  },
  durationGrid: {
    flexWrap: 'wrap',
    gap: Spacing.px2,
  },
  durationOption: {
    minWidth: '30%',
    minHeight: 48,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.px3,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    backgroundColor: Colors.inkMid,
  },
  durationOptionSelected: {
    borderColor: Colors.duneGold,
    backgroundColor: Colors.duneGold,
  },
  sheetActions: {
    gap: Spacing.px2,
    marginTop: Spacing.px1,
  },
  sheetSecondaryBtn: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    backgroundColor: Colors.inkMid,
  },
  sheetPrimaryBtn: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.xl,
    backgroundColor: Colors.duneGold,
  },
  deleteConfirmBtn: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.xl,
    backgroundColor: '#9E2F28',
  },
});
