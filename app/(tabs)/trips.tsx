// ============================================================
// RAHHAL | رحّال — Completed Trips Screen ("رحلاتي")
// Shows ONLY completed/past trips.
// ============================================================

import React, { useState } from 'react';
import {
  View, ScrollView, Pressable, StyleSheet, Text, Modal,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Compass,
  Trophy,
  Route,
  Luggage,
} from 'lucide-react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import { Colors, Spacing, Radius, Shadow, HIT_SLOP } from '../../constants/tokens';
import { RahhalText } from '../../components/ui';
import { EnvironmentalTexture } from '../../components/DesertEnvironment';
import { RahhalImage } from '../../components/RahhalImage';
import type { CompletedTrip, Stop } from '../../types';

export default function TripsScreen() {
  const lang = useAppStore((s) => s.lang);
  const completedTrips = useAppStore((s) => s.completedTrips);
  const { t, dir } = useTranslation(lang);
  const insets = useSafeAreaInsets();
  const [selectedTrip, setSelectedTrip] = useState<CompletedTrip | null>(null);

  const ChevronIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <View style={styles.screen}>
      <EnvironmentalTexture />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header section */}
        <View style={styles.headerBox}>
          <View style={[styles.titleRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <View style={styles.headerIconWrapper}>
              <Luggage size={22} color={Colors.duneGold} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <RahhalText lang={lang} size="xl" weight="bold" color={Colors.textPrimary}>
                {t('tripsTitle')}
              </RahhalText>
              <RahhalText lang={lang} size="xs" color={Colors.textMuted}>
                {t('tripsSubTitle')}
              </RahhalText>
            </View>
          </View>
        </View>

        {/* List of completed trips OR empty state */}
        {completedTrips.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBg}>
              <Sparkles size={36} color={Colors.duneGold} strokeWidth={1.5} />
            </View>
            <RahhalText lang={lang} size="lg" weight="bold" textAlign="center" color={Colors.textPrimary} style={styles.emptyTitle}>
              {t('tripsEmptyTitle')}
            </RahhalText>

            <RahhalText lang={lang} size="sm" textAlign="center" color={Colors.textMuted} style={styles.emptySub}>
              {t('tripsEmptySub')}
            </RahhalText>

            <Pressable
              onPress={() => router.push('/plan' as any)}
              style={({ pressed }) => [
                styles.startCtaBtn,
                { opacity: pressed ? 0.88 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('tripsStartCTA')}
              hitSlop={HIT_SLOP}
            >
              <Compass size={18} color={Colors.textInverse} strokeWidth={2} />
              <RahhalText lang={lang} size="sm" weight="bold" color={Colors.textInverse}>
                {t('tripsStartCTA')}
              </RahhalText>
            </Pressable>
          </View>
        ) : (
          <View style={styles.tripsList}>
            {completedTrips.map((trip) => (
              <View key={trip.id} style={styles.tripCard}>
                <View style={[styles.cardHeader, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                  <View style={styles.cityBadge}>
                    <MapPin size={12} color={Colors.goldLight} />
                    <RahhalText lang={lang} size="xs" weight="bold" color={Colors.goldLight}>
                      {trip.city[lang]}
                    </RahhalText>
                  </View>
                  <View style={styles.completedBadge}>
                    <CheckCircle2 size={12} color="#4ADE80" />
                    <RahhalText lang={lang} size="xs" weight="semibold" color="#4ADE80">
                      {t('tripsCompletedBadge')}
                    </RahhalText>
                  </View>
                </View>

                <RahhalText lang={lang} size="lg" weight="bold" color={Colors.textPrimary} style={{ marginBottom: 4 }}>
                  {trip.title[lang]}
                </RahhalText>

                <View style={[styles.metaRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                  <View style={[styles.metaItem, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    <Trophy size={13} color={Colors.duneGold} />
                    <RahhalText lang={lang} size="xs" weight="bold" color={Colors.duneGold}>
                      {t('tripsCompletedCount', { count: trip.completedStopsCount })}
                    </RahhalText>
                  </View>

                  <View style={[styles.metaItem, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    <Calendar size={13} color={Colors.textMuted} />
                    <RahhalText lang={lang} size="xs" color={Colors.textMuted}>
                      {t('tripsCompletedAt', { date: trip.completedAt[lang] })}
                    </RahhalText>
                  </View>
                </View>

                <Pressable
                  onPress={() => setSelectedTrip(trip)}
                  style={({ pressed }) => [
                    styles.viewTripBtn,
                    { opacity: pressed ? 0.85 : 1 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('tripsViewCTA')}
                  hitSlop={HIT_SLOP}
                >
                  <RahhalText lang={lang} size="sm" weight="bold" color={Colors.duneGold}>
                    {t('tripsViewCTA')}
                  </RahhalText>
                  <ChevronIcon size={16} color={Colors.duneGold} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Completed Trip Detail Modal */}
      {selectedTrip && (
        <Modal
          visible={!!selectedTrip}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setSelectedTrip(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={[styles.modalHeader, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                <View style={{ flex: 1 }}>
                  <RahhalText lang={lang} size="lg" weight="bold" color={Colors.goldLight}>
                    {selectedTrip.title[lang]}
                  </RahhalText>
                  <RahhalText lang={lang} size="xs" color={Colors.textMuted}>
                    {t('tripsCompletedAt', { date: selectedTrip.completedAt[lang] })}
                  </RahhalText>
                </View>

                <Pressable
                  onPress={() => setSelectedTrip(null)}
                  style={styles.closeBtn}
                  hitSlop={HIT_SLOP}
                >
                  <X size={20} color={Colors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <View style={{ gap: 12, paddingVertical: 12 }}>
                  {selectedTrip.stops.map((stop, idx) => (
                    <View key={stop.id || idx} style={[styles.stopCard, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                      <RahhalImage uri={stop.image} style={styles.stopImage} fallbackLabel={stop.name[lang]} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={[styles.stopBadgeRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                          <View style={styles.stopNumBadge}>
                            <RahhalText lang={lang} size="xs" weight="bold" color={Colors.inkBase}>
                              #{idx + 1}
                            </RahhalText>
                          </View>
                          <RahhalText lang={lang} size="xs" color={Colors.duneGold}>
                            {stop.arrivalTime}
                          </RahhalText>
                        </View>

                        <RahhalText lang={lang} size="sm" weight="bold" numberOfLines={1}>
                          {stop.name[lang]}
                        </RahhalText>

                        <RahhalText lang={lang} size="xs" color={Colors.textMuted} numberOfLines={2}>
                          {stop.description[lang]}
                        </RahhalText>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    paddingHorizontal: Spacing.px4,
    paddingTop: Spacing.px4,
  },
  headerBox: {
    marginBottom: Spacing.px5,
  },
  titleRow: {
    alignItems: 'center',
    gap: Spacing.px3,
  },
  headerIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    marginTop: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.px6,
    paddingVertical: Spacing.px8,
    backgroundColor: 'rgba(23,24,20,0.85)',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.18)',
  },
  emptyIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(212,175,55,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.px4,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  emptyTitle: {
    marginBottom: Spacing.px2,
    lineHeight: 28,
  },
  emptySub: {
    marginBottom: Spacing.px6,
  },
  startCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.duneGold,
    paddingHorizontal: Spacing.px6,
    paddingVertical: Spacing.px3,
    borderRadius: Radius.lg,
    ...Shadow.gold,
  },
  tripsList: {
    gap: Spacing.px4,
  },
  tripCard: {
    backgroundColor: 'rgba(23,24,20,0.92)',
    borderRadius: Radius.lg,
    padding: Spacing.px4,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
    gap: Spacing.px3,
  },
  cardHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(212,175,55,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(74,222,128,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  metaRow: {
    alignItems: 'center',
    gap: Spacing.px4,
  },
  metaItem: {
    alignItems: 'center',
    gap: 5,
  },
  viewTripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
    paddingVertical: 10,
    borderRadius: Radius.md,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1A1B16',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '85%',
    padding: Spacing.px5,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
  },
  modalHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.px3,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.15)',
    marginBottom: Spacing.px3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopCard: {
    backgroundColor: 'rgba(42,42,36,0.7)',
    borderRadius: Radius.md,
    padding: Spacing.px3,
    gap: Spacing.px3,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.15)',
  },
  stopImage: {
    width: 64,
    height: 64,
    borderRadius: Radius.sm,
  },
  stopBadgeRow: {
    alignItems: 'center',
    gap: 6,
  },
  stopNumBadge: {
    backgroundColor: Colors.duneGold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
