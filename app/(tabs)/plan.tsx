// ============================================================
// RAHHAL | Plan Tab Screen
// ============================================================

import React, { useEffect, useState } from 'react';
import {
  View, ScrollView, Pressable, StyleSheet, Text, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import {
  Accessibility,
  Baby,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clapperboard,
  Clock,
  Coffee,
  Crown,
  Gem,
  Heart,
  Eye,
  Landmark,
  Leaf,
  Lock,
  MapPin,
  Mountain,
  Moon,
  Palette,
  Rocket,
  ShoppingBag,
  Snowflake,
  Sunrise,
  Tent,
  User,
  Users,
  Utensils,
  VolumeX,
  Wallet,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import { Colors, Spacing, Radius, HIT_SLOP } from '../../constants/tokens';
import { RahhalText, Chip } from '../../components/ui';
import { EnvironmentalTexture } from '../../components/DesertEnvironment';
import type { TravelGoal, BudgetTier, TravelPace, GroupType } from '../../types';

const GOALS: Array<{ id: TravelGoal; Icon: LucideIcon; titleKey: string; descKey: string }> = [
  { id: 'culture',       Icon: Landmark,     titleKey: 'goalCulture',       descKey: 'goalCultureDesc' },
  { id: 'local',         Icon: Coffee,       titleKey: 'goalLocal',         descKey: 'goalLocalDesc' },
  { id: 'relaxation',    Icon: Leaf,         titleKey: 'goalRelaxation',    descKey: 'goalRelaxationDesc' },
  { id: 'nature',        Icon: Mountain,     titleKey: 'goalNature',        descKey: 'goalNatureDesc' },
  { id: 'adventure',     Icon: Tent,         titleKey: 'goalAdventure',     descKey: 'goalAdventureDesc' },
  { id: 'food',          Icon: Utensils,     titleKey: 'goalFood',          descKey: 'goalFoodDesc' },
  { id: 'entertainment', Icon: Clapperboard, titleKey: 'goalEntertainment', descKey: 'goalEntertainmentDesc' },
];

const INTERESTS: Array<{ id: string; key: string; Icon: LucideIcon }> = [
  { id: 'museums',       key: 'interestMuseums',      Icon: Landmark },
  { id: 'heritage',      key: 'interestHeritage',     Icon: Landmark },
  { id: 'souqs',         key: 'interestSouqs',        Icon: ShoppingBag },
  { id: 'coffee',        key: 'interestCoffee',       Icon: Coffee },
  { id: 'food',          key: 'interestFood',         Icon: Utensils },
  { id: 'architecture',  key: 'interestArchitecture', Icon: Building2 },
  { id: 'nature',        key: 'interestNature',       Icon: Leaf },
  { id: 'desert',        key: 'interestDesert',       Icon: Tent },
  { id: 'art',           key: 'interestArt',          Icon: Palette },
  { id: 'shopping',      key: 'interestShopping',     Icon: ShoppingBag },
  { id: 'family',        key: 'interestFamily',       Icon: Users },
  { id: 'nightlife',     key: 'interestNightlife',    Icon: Moon },
];

const HOUR_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1);
const PLANNING_BACKGROUND = '#121212';
const PLANNING_TEXTURE_OPACITY = 0.62;

const BUDGETS: Array<{ id: BudgetTier; Icon: LucideIcon; key: string }> = [
  { id: 'budget',  Icon: Wallet, key: 'budgetBudget' },
  { id: 'mid',     Icon: Gem,    key: 'budgetMid' },
  { id: 'premium', Icon: Crown,  key: 'budgetPremium' },
];

const GROUPS: Array<{ id: GroupType; Icon: LucideIcon; key: string }> = [
  { id: 'solo',    Icon: User,  key: 'groupSolo' },
  { id: 'couple',  Icon: Heart, key: 'groupCouple' },
  { id: 'family',  Icon: Baby,  key: 'groupFamily' },
  { id: 'friends', Icon: Users, key: 'groupFriends' },
];

const PACES: Array<{ id: TravelPace; Icon: LucideIcon; titleKey: string; descKey: string }> = [
  { id: 'relaxed',   Icon: Sunrise, titleKey: 'paceSlow',    descKey: 'paceSlowDesc' },
  { id: 'balanced',  Icon: Zap,     titleKey: 'paceBalance', descKey: 'paceBalanceDesc' },
  { id: 'intensive', Icon: Rocket,  titleKey: 'paceFast',    descKey: 'paceFastDesc' },
];

const CONSTRAINTS: Array<{ id: string; key: string; Icon: LucideIcon }> = [
  { id: 'prayer',        key: 'constraintPrayer',       Icon: Landmark },
  { id: 'wheelchair',    key: 'constraintWheelchair',   Icon: Accessibility },
  { id: 'kids',          key: 'constraintKids',         Icon: Baby },
  { id: 'nobudget',      key: 'constraintNoBudget',     Icon: CircleDollarSign },
  { id: 'outdoor-view',  key: 'constraintOutdoorView',  Icon: Eye },
  { id: 'indoor-ac',     key: 'constraintIndoorAc',     Icon: Snowflake },
  { id: 'family-private', key: 'constraintFamilyPrivate', Icon: Lock },
  { id: 'youth-groups',  key: 'constraintYouthGroups',  Icon: Users },
  { id: 'quiet-places',  key: 'constraintQuietPlaces',  Icon: VolumeX },
];

const SAUDI_CITIES = [
  { id: 'riyadh', name: { ar: 'الرياض', en: 'Riyadh' } },
  { id: 'jeddah', name: { ar: 'جدة', en: 'Jeddah' } },
  { id: 'makkah', name: { ar: 'مكة المكرمة', en: 'Makkah' } },
  { id: 'madinah', name: { ar: 'المدينة المنورة', en: 'Madinah' } },
  { id: 'dammam', name: { ar: 'الدمام', en: 'Dammam' } },
  { id: 'khobar', name: { ar: 'الخبر', en: 'Khobar' } },
  { id: 'abha', name: { ar: 'أبها', en: 'Abha' } },
  { id: 'taif', name: { ar: 'الطائف', en: 'Taif' } },
  { id: 'alula', name: { ar: 'العلا', en: 'AlUla' } },
];

const TOTAL_STEPS = 8;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function GoalCard({
  goal,
  selected,
  fullWidth,
  lang,
  dir,
  title,
  description,
  onSelect,
}: {
  goal: (typeof GOALS)[number];
  selected: boolean;
  fullWidth: boolean;
  lang: 'ar' | 'en';
  dir: 'rtl' | 'ltr';
  title: string;
  description: string;
  onSelect: () => void;
}) {
  const pressScale = useSharedValue(1);
  const selectedProgress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    selectedProgress.value = withTiming(selected ? 1 : 0, {
      duration: 170,
      easing: Easing.out(Easing.cubic),
    });
  }, [selected, selectedProgress]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
    backgroundColor: interpolateColor(
      selectedProgress.value,
      [0, 1],
      ['rgba(34,36,31,0.92)', 'rgba(43,38,24,0.96)']
    ),
    borderColor: interpolateColor(
      selectedProgress.value,
      [0, 1],
      [Colors.inkBorder, Colors.duneGold]
    ),
    shadowOpacity: 0.12 + selectedProgress.value * 0.06,
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: selectedProgress.value,
    transform: [{ scale: 0.82 + selectedProgress.value * 0.18 }],
  }));

  const Icon = goal.Icon;

  return (
    <AnimatedPressable
      onPress={onSelect}
      onPressIn={() => {
        pressScale.value = withTiming(0.98, { duration: 80, easing: Easing.out(Easing.quad) });
      }}
      onPressOut={() => {
        pressScale.value = withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) });
      }}
      style={[styles.goalTile, fullWidth && styles.goalTileFull, cardStyle]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      hitSlop={HIT_SLOP}
    >
      <View pointerEvents="none" style={styles.goalMotif}>
        <Svg width="100%" height="100%" viewBox="0 0 180 112" preserveAspectRatio="none">
          <Path d="M-10 88 C24 68 46 78 77 58 C108 38 132 46 190 18" stroke={Colors.duneGold} strokeWidth={1} opacity={0.16} fill="none" />
          <Path d="M-8 108 C26 88 58 96 91 73 C124 49 148 54 190 37" stroke={Colors.sand} strokeWidth={0.8} opacity={0.12} fill="none" />
          <Path d="M22 20 C48 30 76 25 105 15 C132 6 151 9 188 0" stroke={Colors.sandLight} strokeWidth={0.7} opacity={0.07} fill="none" />
        </Svg>
      </View>

      <Animated.View style={[styles.goalCheck, checkStyle]}>
        <Check size={12} color={PLANNING_BACKGROUND} strokeWidth={2.5} />
      </Animated.View>

      <View
        style={[
          styles.goalTileInner,
          fullWidth && styles.goalTileInnerFull,
          { flexDirection: fullWidth ? (dir === 'rtl' ? 'row-reverse' : 'row') : 'column' },
        ]}
      >
        <View
          style={[
            styles.goalIconWrap,
            selected && styles.goalIconWrapSelected,
            !fullWidth && { alignSelf: dir === 'rtl' ? 'flex-end' : 'flex-start' },
          ]}
        >
          <Icon size={fullWidth ? 22 : 23} color={selected ? Colors.duneGold : Colors.sand} strokeWidth={1.9} />
        </View>
        <View style={[styles.goalTextBlock, fullWidth && styles.goalTextBlockFull]}>
          <RahhalText
            lang={lang}
            size="sm"
            weight={selected ? 'bold' : 'semibold'}
            color={selected ? Colors.duneGold : Colors.textPrimary}
            numberOfLines={1}
          >
            {title}
          </RahhalText>
          <RahhalText lang={lang} size="xs" color={Colors.textSecondary} numberOfLines={2} style={styles.goalDesc}>
            {description}
          </RahhalText>
        </View>
      </View>
    </AnimatedPressable>
  );
}

export default function PlanScreen() {
  const lang = useAppStore((s) => s.lang);
  const preferences = useAppStore((s) => s.preferences);
  const stops = useAppStore((s) => s.stops);
  const setPreferences = useAppStore((s) => s.setPreferences);
  const { t, dir } = useTranslation(lang);
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);

  const toggleInterest = (id: string) => {
    const current = preferences.interests;
    const next = current.includes(id)
      ? current.filter((i) => i !== id)
      : [...current, id];
    setPreferences({ interests: next });
  };

  const toggleConstraint = (id: string) => {
    const current = preferences.constraints;
    const next = current.includes(id)
      ? current.filter((c) => c !== id)
      : [...current, id];
    setPreferences({ constraints: next });
  };

  const goNext = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep(step + 1);
    } else {
      console.log('=== TRIP DATA COLLECTED ===');
      console.log(JSON.stringify(preferences, null, 2));
      console.log('===========================');
      Alert.alert(
        'Trip Data Collected',
        'Check the console for the full UserPreferences object.',
        [{ text: 'OK', onPress: () => exitPlan() }]
      );
    }
  };
  const goPrev = () => { if (step > 0) setStep(step - 1); };
  const exitPlan = () => {
    router.navigate(stops.length ? '/(tabs)/itinerary' : '/(tabs)/discover');
  };

  const BackIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const stepTitles = [
    t('personStep0Title' as any),
    t('personStep1Title'), t('personStep2Title'), t('personStep3Title'),
    t('personStep4Title'), t('personStep5Title'), t('personStep6Title'),
    t('personStep7Title'),
  ];
  const stepSubs = [
    t('personStep0Sub' as any),
    t('personStep1Sub'), t('personStep2Sub'), t('personStep3Sub'),
    t('personStep4Sub'), t('personStep5Sub'), t('personStep6Sub'),
    t('personStep7Sub'),
  ];

  return (
    <View style={styles.screen}>
      <EnvironmentalTexture style={styles.planTexture} />
      <View style={styles.progressSection}>
        <RahhalText lang={lang} size="xs" weight="semibold" color={Colors.sand} textAlign="center">
          {t('personStepOf', { current: step + 1, total: TOTAL_STEPS })}
        </RahhalText>
        <View style={[styles.progressSegments, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressSegment,
                i < step && styles.progressSegmentDone,
                i === step && styles.progressSegmentActive,
              ]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stepHeader}>
          <View style={[styles.stepTitleRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <View style={{ flex: 1 }}>
              <RahhalText lang={lang} size="lg" weight="bold" style={styles.stepTitle}>
                {stepTitles[step]}
              </RahhalText>
              <RahhalText lang={lang} size="sm" color={Colors.textSecondary}>
                {stepSubs[step]}
              </RahhalText>
            </View>
            <Pressable
              onPress={exitPlan}
              style={({ pressed }) => [styles.exitBtn, { opacity: pressed ? 0.76 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
              accessibilityRole="button"
              accessibilityLabel={t('personExit')}
              hitSlop={HIT_SLOP}
            >
              <X size={18} color={Colors.textSecondary} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {step === 0 && (
          <View style={styles.tripleRow}>
            {SAUDI_CITIES.map((c) => {
              const sel = preferences.city === c.id;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setPreferences({ city: c.id })}
                  style={[styles.optionTile, sel && styles.optionTileSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                >
                  <MapPin size={28} color={sel ? Colors.duneGold : Colors.sand} strokeWidth={1.8} />
                  <RahhalText lang={lang} size="sm" weight={sel ? 'bold' : 'regular'} color={sel ? Colors.duneGold : Colors.textSecondary} textAlign="center">
                    {c.name[lang]}
                  </RahhalText>
                  {sel && <View style={styles.optionCheckDot} />}
                </Pressable>
              );
            })}
          </View>
        )}

        {step === 1 && (
          <View style={styles.goalGrid}>
            {GOALS.map((g, index) => {
              const selected = preferences.goal === g.id;
              const fullWidth = GOALS.length % 2 === 1 && index === GOALS.length - 1;
              return (
                <GoalCard
                  key={g.id}
                  goal={g}
                  selected={selected}
                  fullWidth={fullWidth}
                  lang={lang}
                  dir={dir}
                  title={t(g.titleKey as any)}
                  description={t(g.descKey as any)}
                  onSelect={() => setPreferences({ goal: g.id })}
                />
              );
            })}
          </View>
        )}

        {step === 2 && (
          <View style={[styles.chipWrap, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            {INTERESTS.map((item) => {
              const selected = preferences.interests.includes(item.id);
              return (
                <Chip
                  key={item.id}
                  icon={<item.Icon size={14} color={selected ? Colors.duneGold : Colors.textMuted} strokeWidth={1.8} />}
                  label={t(item.key as any)}
                  selected={selected}
                  onPress={() => toggleInterest(item.id)}
                  lang={lang}
                />
              );
            })}
          </View>
        )}

        {step === 3 && (
          <View style={styles.hoursBlock}>
            <View style={[styles.hoursSummary, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              <View style={styles.hoursIcon}>
                <Clock size={22} color={Colors.duneGold} strokeWidth={1.8} />
              </View>
              <Text style={styles.hoursNumber}>{preferences.hours}</Text>
              <RahhalText lang={lang} size="base" color={Colors.textSecondary}>
                {t('hoursSuffix')}
              </RahhalText>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.hourWheelContent, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}
            >
              {HOUR_OPTIONS.map((hour) => {
                const selected = preferences.hours === hour;
                return (
                  <Pressable
                    key={hour}
                    onPress={() => setPreferences({ hours: hour })}
                    style={[styles.hourTick, selected && styles.hourTickSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.hourTickText, selected && styles.hourTickTextSelected]}>{hour}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {step === 4 && (
          <View style={styles.tripleRow}>
            {BUDGETS.map((b) => {
              const sel = preferences.budget === b.id;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => setPreferences({ budget: b.id })}
                  style={[styles.optionTile, sel && styles.optionTileSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                >
                  <b.Icon size={28} color={sel ? Colors.duneGold : Colors.sand} strokeWidth={1.8} />
                  <RahhalText lang={lang} size="sm" weight={sel ? 'bold' : 'regular'} color={sel ? Colors.duneGold : Colors.textSecondary} textAlign="center">
                    {t(b.key as any)}
                  </RahhalText>
                  {sel && <View style={styles.optionCheckDot} />}
                </Pressable>
              );
            })}
          </View>
        )}

        {step === 5 && (
          <View style={styles.tripleRow}>
            {GROUPS.map((g) => {
              const sel = preferences.groupType === g.id;
              return (
                <Pressable
                  key={g.id}
                  onPress={() => setPreferences({ groupType: g.id })}
                  style={[styles.optionTile, sel && styles.optionTileSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                >
                  <g.Icon size={28} color={sel ? Colors.duneGold : Colors.sand} strokeWidth={1.8} />
                  <RahhalText lang={lang} size="sm" weight={sel ? 'bold' : 'regular'} color={sel ? Colors.duneGold : Colors.textSecondary} textAlign="center">
                    {t(g.key as any)}
                  </RahhalText>
                  {sel && <View style={styles.optionCheckDot} />}
                </Pressable>
              );
            })}
          </View>
        )}

        {step === 6 && (
          <View style={styles.paceList}>
            {PACES.map((p) => {
              const sel = preferences.pace === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setPreferences({ pace: p.id })}
                  style={[styles.paceTile, sel && styles.paceTileSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                >
                  <View style={[styles.paceTileInner, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                    <p.Icon size={28} color={sel ? Colors.duneGold : Colors.sand} strokeWidth={1.8} />
                    <View style={{ flex: 1 }}>
                      <RahhalText lang={lang} size="base" weight="semibold" color={sel ? Colors.duneGold : Colors.textPrimary}>
                        {t(p.titleKey as any)}
                      </RahhalText>
                      <RahhalText lang={lang} size="sm" color={Colors.textMuted}>{t(p.descKey as any)}</RahhalText>
                    </View>
                    {sel && <Check size={18} color={Colors.duneGold} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {step === 7 && (
          <View style={styles.summaryBlock}>
            <View style={[styles.chipWrap, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
              {CONSTRAINTS.map((c) => {
                const selected = preferences.constraints.includes(c.id);
                return (
                  <Chip
                    key={c.id}
                    icon={<c.Icon size={14} color={selected ? Colors.duneGold : Colors.textMuted} strokeWidth={1.8} />}
                    label={t(c.key as any)}
                    selected={selected}
                    onPress={() => toggleConstraint(c.id)}
                    lang={lang}
                  />
                );
              })}
            </View>

            <View style={styles.summaryCard}>
              <RahhalText lang={lang} size="sm" weight="bold" color={Colors.textSecondary} style={{ marginBottom: Spacing.px3 }}>
                {t('summaryTitle')}
              </RahhalText>
              {[
                { label: t('summaryCity' as any), value: SAUDI_CITIES.find((c) => c.id === preferences.city)?.name[lang] || preferences.city },
                { label: t('summaryGoal'), value: t(('goal' + preferences.goal.charAt(0).toUpperCase() + preferences.goal.slice(1)) as any) },
                { label: t('summaryBudget'), value: t(('budget' + preferences.budget.charAt(0).toUpperCase() + preferences.budget.slice(1)) as any) },
                { label: t('summaryTime'), value: t('hoursLabel', { n: preferences.hours }) },
                { label: t('summaryPace'), value: t(preferences.pace === 'relaxed' ? 'paceSlow' : preferences.pace === 'balanced' ? 'paceBalance' : 'paceFast') },
              ].map((row) => (
                <View key={row.label} style={[styles.summaryRow, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
                  <RahhalText lang={lang} size="sm" color={Colors.textMuted}>{row.label}</RahhalText>
                  <RahhalText lang={lang} size="sm" weight="semibold" color={Colors.duneGold}>{row.value}</RahhalText>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            flexDirection: dir === 'rtl' ? 'row-reverse' : 'row',
            paddingBottom: Math.max(insets.bottom, Spacing.px3),
          },
        ]}
      >
        {step > 0 ? (
          <Pressable
            onPress={goPrev}
            style={({ pressed }) => [
              styles.prevBtn,
              {
                flexDirection: dir === 'rtl' ? 'row-reverse' : 'row',
                opacity: pressed ? 0.82 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('personBack')}
            hitSlop={HIT_SLOP}
          >
            <BackIcon size={20} color={Colors.textSecondary} />
            <RahhalText lang={lang} size="sm" weight="semibold" color={Colors.textSecondary}>{t('personBack')}</RahhalText>
          </Pressable>
        ) : null}

        <Pressable
          onPress={goNext}
          style={({ pressed }) => [
            styles.nextButton,
            {
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.985 : 1 }],
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={step === TOTAL_STEPS - 1 ? t('personGenerate') : t('personContinue')}
          hitSlop={HIT_SLOP}
        >
          <View style={[styles.actionButtonInner, { flexDirection: dir === 'rtl' ? 'row-reverse' : 'row' }]}>
            <RahhalText lang={lang} size="base" weight="bold" color={PLANNING_BACKGROUND} textAlign="center">
              {step === TOTAL_STEPS - 1 ? t('personGenerate') : t('personContinue')}
            </RahhalText>
            <NextIcon size={18} color={PLANNING_BACKGROUND} strokeWidth={2.2} />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PLANNING_BACKGROUND },
  planTexture: {
    opacity: PLANNING_TEXTURE_OPACITY,
  },
  progressSection: {
    paddingHorizontal: Spacing.px5,
    paddingTop: Spacing.px3,
    paddingBottom: Spacing.px2,
    gap: 6,
    backgroundColor: Colors.transparent,
  },
  progressSegments: {
    justifyContent: 'center',
    gap: 6,
  },
  progressSegment: {
    width: 18,
    height: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.inkLight,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
  },
  progressSegmentActive: {
    width: 28,
    backgroundColor: Colors.duneGold,
    borderColor: Colors.sandLight,
  },
  progressSegmentDone: {
    backgroundColor: Colors.duneGold,
    borderColor: Colors.duneGold + '99',
  },
  scroll: { flex: 1, backgroundColor: Colors.transparent },
  scrollContent: { paddingHorizontal: Spacing.px5, paddingBottom: Spacing.px5 },
  stepHeader: { gap: 3, marginBottom: Spacing.px3 },
  stepTitleRow: { alignItems: 'flex-start', gap: Spacing.px3 },
  stepTitle: { marginTop: 0 },
  exitBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    backgroundColor: 'rgba(34,36,31,0.84)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  goalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.px2 },
  goalTile: {
    width: '48.4%',
    borderRadius: Radius.xl,
    borderWidth: 1.2,
    borderColor: Colors.inkBorder,
    padding: Spacing.px3,
    height: 116,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  goalTileFull: {
    width: '100%',
    height: 84,
  },
  goalCheck: {
    position: 'absolute',
    top: 9,
    end: 9,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.duneGold,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  goalMotif: {
    ...StyleSheet.absoluteFillObject,
    opacity: 1,
  },
  goalTileInner: {
    flex: 1,
    gap: 7,
    zIndex: 1,
  },
  goalTileInnerFull: {
    alignItems: 'center',
    gap: Spacing.px3,
    paddingEnd: Spacing.px6,
  },
  goalIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(201,181,140,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,181,140,0.12)',
  },
  goalIconWrapSelected: {
    backgroundColor: 'rgba(216,192,157,0.14)',
    borderColor: 'rgba(216,192,157,0.38)',
  },
  goalTextBlock: {
    flex: 1,
    gap: 1,
  },
  goalTextBlockFull: {
    paddingEnd: Spacing.px2,
  },
  goalDesc: {
    maxWidth: '98%',
  },

  chipWrap: { flexWrap: 'wrap', gap: Spacing.px2 },

  hoursBlock: { alignItems: 'center', gap: Spacing.px4, paddingVertical: Spacing.px4 },
  hoursSummary: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px3,
    backgroundColor: Colors.goldSurface,
    borderWidth: 1,
    borderColor: Colors.duneGold + '55',
    borderRadius: Radius.xxl,
    paddingHorizontal: Spacing.px5,
    paddingVertical: Spacing.px3,
  },
  hoursIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245,200,66,0.12)',
    borderWidth: 1,
    borderColor: Colors.duneGold + '44',
  },
  hoursNumber: {
    fontSize: 54,
    color: Colors.duneGold,
    fontFamily: 'Inter_700Bold',
    lineHeight: 62,
  },
  hourWheelContent: {
    alignItems: 'center',
    gap: Spacing.px2,
    paddingHorizontal: Spacing.px1,
    paddingVertical: Spacing.px1,
  },
  hourTick: {
    width: 48,
    height: 56,
    borderRadius: Radius.xl,
    backgroundColor: Colors.inkMid,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  hourTickSelected: {
    backgroundColor: Colors.duneGold,
    borderColor: Colors.sandLight,
  },
  hourTickText: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
  },
  hourTickTextSelected: {
    color: Colors.textInverse,
    fontFamily: 'Inter_700Bold',
  },

  tripleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.px2 },
  optionTile: {
    flex: 1, minWidth: '28%',
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px3,
    alignItems: 'center',
    gap: Spacing.px1,
    minHeight: 78,
    position: 'relative',
  },
  optionTileSelected: {
    borderColor: Colors.duneGold,
    backgroundColor: 'rgba(216,192,157,0.14)',
  },
  optionCheckDot: {
    position: 'absolute', top: 8, end: 8,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: Colors.duneGold,
  },

  paceList: { gap: Spacing.px3 },
  paceTile: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    overflow: 'hidden',
    minHeight: 72,
  },
  paceTileSelected: {
    borderColor: Colors.duneGold,
    backgroundColor: 'rgba(216,192,157,0.14)',
  },
  paceTileInner: {
    padding: Spacing.px4,
    alignItems: 'center',
    gap: Spacing.px3,
  },

  summaryBlock: { gap: Spacing.px5 },
  summaryCard: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px5,
  },
  summaryRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.px2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkBorder,
    gap: Spacing.px3,
  },

  footer: {
    alignItems: 'center',
    width: '100%',
    gap: Spacing.px2,
    paddingHorizontal: Spacing.px5,
    paddingVertical: Spacing.px3,
    borderTopWidth: 1,
    borderTopColor: Colors.inkBorder,
    backgroundColor: PLANNING_BACKGROUND,
  },
  nextButton: {
    flex: 1,
    minHeight: 52,
    backgroundColor: Colors.duneGold,
    borderWidth: 1,
    borderColor: Colors.sandLight + '66',
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    paddingHorizontal: Spacing.px4,
  },
  prevBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    minWidth: 104,
    minHeight: 52,
    paddingHorizontal: Spacing.px4,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    backgroundColor: 'rgba(34,36,31,0.84)',
  },
});
