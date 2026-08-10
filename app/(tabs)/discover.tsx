// ============================================================
// RAHHAL | Discover Screen (Tab)
// ============================================================

import React from 'react';
import {
  View, ScrollView, Pressable, StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import {
  ChevronRight, ChevronLeft, Compass, Eye, Headphones, Languages, Route,
} from 'lucide-react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import { FEATURED_CITIES, STOPS_DIRIYAH } from '../../data/mockData';
import { Colors, Spacing, Radius, Shadow } from '../../constants/tokens';
import { RahhalText, SectionHeader } from '../../components/ui';
import { DesertPhotoBackground } from '../../components/DesertEnvironment';
import { RahhalImage } from '../../components/RahhalImage';
import type { FeaturedCity, Stop } from '../../types';

function HeroBanner() {
  const lang = useAppStore((s) => s.lang);
  const { t, dir } = useTranslation(lang);
  const ChevronIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <Pressable
      onPress={() => router.push('/(tabs)/plan')}
      style={styles.hero}
      accessibilityRole="button"
      accessibilityLabel={t('discoverCTA')}
    >
      <View style={styles.heroTextShade} />
      <View style={[styles.heroContent, { alignItems: dir === 'rtl' ? 'flex-end' : 'flex-start' }]}>
        <View style={styles.heroBadge}>
          <Compass size={13} color={Colors.goldLight} strokeWidth={2} />
          <RahhalText lang={lang} size="xs" weight="bold" color={Colors.goldLight}>
            {t('discoverBadge')}
          </RahhalText>
        </View>
        <RahhalText lang={lang} size="xl" weight="black" style={styles.heroTitle}>
          {t('discoverHero')}
        </RahhalText>
        <RahhalText lang={lang} size="sm" color={Colors.textSecondary} style={styles.heroCopy}>
          {t('appTagline')}
        </RahhalText>
        <View style={[styles.heroCTA, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
          <Route size={16} color={Colors.textInverse} strokeWidth={2.2} />
          <RahhalText lang={lang} size="sm" weight="bold" color={Colors.textInverse}>
            {t('discoverCTA')}
          </RahhalText>
          <ChevronIcon size={15} color={Colors.textInverse} strokeWidth={2.2} />
        </View>
      </View>
    </Pressable>
  );
}

function CityCard({ city, lang }: { city: FeaturedCity; lang: 'ar' | 'en' }) {
  return (
    <Pressable
      onPress={() => router.push('/(tabs)/plan')}
      style={({ pressed }) => [styles.cityCard, { opacity: pressed ? 0.88 : 1 }]}
      accessibilityRole="button"
    >
      <RahhalImage
        uri={city.image}
        style={StyleSheet.absoluteFillObject}
        fallbackLabel={city.name[lang]}
      />
      <View style={styles.cityOverlay} />
      <View style={styles.cityContent}>
        <View style={styles.cityTagRow}>
          <RahhalText lang={lang} size="xs" weight="semibold" color={Colors.goldLight}>
            {city.tag[lang]}
          </RahhalText>
        </View>
        <RahhalText lang={lang} size="base" weight="bold">
          {city.name[lang]}
        </RahhalText>
        <RahhalText lang={lang} size="xs" color={Colors.textSecondary} numberOfLines={2}>
          {city.tagline[lang]}
        </RahhalText>
      </View>
    </Pressable>
  );
}

function PopularCard({ stop, lang }: { stop: Stop; lang: 'ar' | 'en' }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.popularCard, { opacity: pressed ? 0.9 : 1 }]}
      accessibilityRole="button"
    >
      <RahhalImage uri={stop.image} style={styles.popularImg} fallbackLabel={stop.name[lang]} />
      <View style={styles.popularBody}>
        <View style={styles.popularCostBadge}>
          <RahhalText size="xs" weight="bold" color={Colors.goldLight}>{stop.cost[lang]}</RahhalText>
        </View>
        <RahhalText lang={lang} size="sm" weight="bold" numberOfLines={2}>
          {stop.name[lang]}
        </RahhalText>
        <RahhalText lang={lang} size="xs" color={Colors.goldLight}>{stop.category[lang]}</RahhalText>
      </View>
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const lang = useAppStore((s) => s.lang);
  const { t, dir } = useTranslation(lang);

  const comingSoon = [
    { Icon: Eye, label: lang === 'ar' ? 'عين السائح' : 'Tourist Eye' },
    { Icon: Headphones, label: lang === 'ar' ? 'مرشد صوتي' : 'Audio Guide' },
    { Icon: Languages, label: lang === 'ar' ? 'مترجم الثقافة' : 'Culture Translator' },
  ];

  return (
    <View style={styles.screen}>
      <DesertPhotoBackground dim={0.5} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroBanner />

        <View style={styles.section}>
          <SectionHeader
            title={t('discoverFeatured')}
            action={{ label: t('discoverSeeAll'), onPress: () => {} }}
            lang={lang}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.citiesScroll}
          >
            {FEATURED_CITIES.map((city) => (
              <CityCard key={city.id} city={city} lang={lang} />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title={t('discoverPopular')}
            lang={lang}
          />
          <View style={[styles.popularGrid, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            {STOPS_DIRIYAH.slice(0, 2).map((stop) => (
              <PopularCard key={stop.id} stop={stop} lang={lang} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.comingSoonRow}>
            {comingSoon.map(({ Icon, label }) => (
              <View key={label} style={styles.comingSoonItem}>
                <View style={styles.comingSoonIcon}>
                  <Icon size={25} color={Colors.goldLight} strokeWidth={1.8} />
                </View>
                <RahhalText lang={lang} size="xs" color={Colors.textMuted} textAlign="center">
                  {label}
                </RahhalText>
                <View style={styles.comingSoonBadge}>
                  <RahhalText size="xs" color={Colors.stone} weight="semibold">
                    {t('comingSoon')}
                  </RahhalText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.inkDeep },
  content: { paddingBottom: Spacing.px10 },

  hero: {
    height: 292,
    marginHorizontal: Spacing.px4,
    marginTop: Spacing.px4,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
    backgroundColor: 'rgba(23, 24, 20, 0.46)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.22)',
    ...Shadow.lg,
  },
  heroTextShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(23,24,20,0.30)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.px5,
    gap: Spacing.px3,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.px2,
    alignSelf: 'flex-start',
    backgroundColor: Colors.goldSurface,
    paddingHorizontal: Spacing.px3,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  heroTitle: {
    maxWidth: 282,
    color: Colors.textPrimary,
  },
  heroCopy: {
    maxWidth: 282,
  },
  heroCTA: {
    alignItems: 'center',
    gap: Spacing.px2,
    alignSelf: 'flex-start',
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.px4,
    paddingVertical: Spacing.px2 + 2,
    borderRadius: Radius.xl,
    minHeight: 44,
    ...Shadow.gold,
  },

  section: { paddingHorizontal: Spacing.px4, marginTop: Spacing.px6 },

  citiesScroll: { gap: Spacing.px3, paddingBottom: Spacing.px1 },
  cityCard: {
    width: 180,
    height: 120,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: 'rgba(23,24,20,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.18)',
  },
  cityOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(23,24,20,0.66)',
  },
  cityContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.px3,
    gap: 2,
  },
  cityTagRow: { flexDirection: 'row' },

  popularGrid: { gap: Spacing.px3 },
  popularCard: {
    flex: 1,
    backgroundColor: 'rgba(23,24,20,0.78)',
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  popularImg: { width: '100%', height: 110 },
  popularBody: { padding: Spacing.px3, gap: 4 },
  popularCostBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.goldSurface,
    paddingHorizontal: Spacing.px2,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },

  comingSoonRow: {
    flexDirection: 'row',
    gap: Spacing.px3,
  },
  comingSoonItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(23,24,20,0.78)',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.16)',
    padding: Spacing.px4,
    gap: Spacing.px2,
  },
  comingSoonIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.goldSurface,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  comingSoonBadge: {
    paddingHorizontal: Spacing.px2,
    paddingVertical: 2,
    backgroundColor: Colors.stoneDark + '33',
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.stone + '44',
  },
});
