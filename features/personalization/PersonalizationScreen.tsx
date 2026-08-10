// Legacy screen: the runtime planning flow lives in app/(tabs)/plan.tsx.
// ============================================================
// RAHHAL | رحّال — Personalization Screen (7-Step Flow)
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  runOnJS,
  ReduceMotion,
} from 'react-native-reanimated';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Clock,
  Wallet,
  Gem,
  Crown,
  Zap,
  Users,
  User,
  Heart,
  Baby,
  Star,
  Compass,
  Landmark,
  Coffee,
  Leaf,
  Mountain,
  Tent,
  Utensils,
  Clapperboard,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react-native';
import { router } from 'expo-router';

import { Colors, Spacing, Radius, Typography, Shadow, HIT_SLOP } from '../../constants/tokens';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import type { TravelGoal, BudgetTier, TravelPace, GroupType, Language } from '../../types';

const { width: SCREEN_W } = Dimensions.get('window');
const TOTAL_STEPS = 7;

// ---- Goal Data ----
const GOAL_OPTIONS: Array<{ id: TravelGoal; Icon: LucideIcon; titleKey: string; descKey: string }> = [
  { id: 'culture',       Icon: Landmark,     titleKey: 'goalCulture',       descKey: 'goalCultureDesc' },
  { id: 'local',         Icon: Coffee,       titleKey: 'goalLocal',         descKey: 'goalLocalDesc' },
  { id: 'relaxation',    Icon: Leaf,         titleKey: 'goalRelaxation',    descKey: 'goalRelaxationDesc' },
  { id: 'nature',        Icon: Mountain,     titleKey: 'goalNature',        descKey: 'goalNatureDesc' },
  { id: 'adventure',     Icon: Tent,         titleKey: 'goalAdventure',     descKey: 'goalAdventureDesc' },
  { id: 'food',          Icon: Utensils,     titleKey: 'goalFood',          descKey: 'goalFoodDesc' },
  { id: 'entertainment', Icon: Clapperboard, titleKey: 'goalEntertainment', descKey: 'goalEntertainmentDesc' },
];

// ---- Interest Data ----
const INTEREST_KEYS = [
  'interestMuseums',
  'interestHeritage',
  'interestSouqs',
  'interestCoffee',
  'interestFood',
  'interestArchitecture',
  'interestNature',
  'interestDesert',
  'interestArt',
  'interestShopping',
  'interestFamily',
  'interestNightlife',
] as const;

// ---- Budget Data ----
const BUDGET_OPTIONS: Array<{ id: BudgetTier; Icon: LucideIcon; titleKey: string }> = [
  { id: 'budget',  Icon: Wallet, titleKey: 'budgetBudget' },
  { id: 'mid',     Icon: Gem,    titleKey: 'budgetMid' },
  { id: 'premium', Icon: Crown,  titleKey: 'budgetPremium' },
];

// ---- Group Data ----
const GROUP_OPTIONS: Array<{ id: GroupType; Icon: LucideIcon; titleKey: string }> = [
  { id: 'solo',    Icon: User,  titleKey: 'groupSolo' },
  { id: 'couple',  Icon: Heart, titleKey: 'groupCouple' },
  { id: 'family',  Icon: Baby,  titleKey: 'groupFamily' },
  { id: 'friends', Icon: Users, titleKey: 'groupFriends' },
];

// ---- Pace Data ----
const PACE_OPTIONS: Array<{ id: TravelPace; titleKey: string; descKey: string }> = [
  { id: 'relaxed',   titleKey: 'paceSlow',    descKey: 'paceSlowDesc' },
  { id: 'balanced',  titleKey: 'paceBalance', descKey: 'paceBalanceDesc' },
  { id: 'intensive', titleKey: 'paceFast',    descKey: 'paceFastDesc' },
];

// ============================================================
// Main Screen
// ============================================================
export function PersonalizationScreen() {
  const { lang, setIsGenerating, setPreferences, preferences } = useAppStore();
  const { t, dir } = useTranslation(lang as Language);

  const [step, setStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState<TravelGoal>(preferences.goal);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(preferences.interests);
  const [hours, setHours] = useState<number>(preferences.hours);
  const [budget, setBudget] = useState<BudgetTier>(preferences.budget);
  const [groupType, setGroupType] = useState<GroupType>(preferences.groupType);
  const [pace, setPace] = useState<TravelPace>(preferences.pace);

  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const animateTransition = useCallback(
    (nextStep: number, direction: 'forward' | 'back') => {
      const outX = direction === 'forward' ? -30 : 30;
      const inX  = direction === 'forward' ?  30 : -30;

      opacity.value    = withTiming(0, { duration: 180, reduceMotion: ReduceMotion.Never });
      translateX.value = withTiming(outX, { duration: 180, reduceMotion: ReduceMotion.Never }, () => {
        translateX.value = inX;
        runOnJS(setStep)(nextStep);
        opacity.value    = withTiming(1, { duration: 220, reduceMotion: ReduceMotion.Never });
        translateX.value = withSpring(0, { damping: 18, stiffness: 200, reduceMotion: ReduceMotion.Never });
      });
    },
    [opacity, translateX],
  );

  const goNext = useCallback(() => {
    if (step < TOTAL_STEPS - 1) animateTransition(step + 1, 'forward');
  }, [step, animateTransition]);

  const goBack = useCallback(() => {
    if (step > 0) animateTransition(step - 1, 'back');
  }, [step, animateTransition]);

  const handleGenerate = useCallback(() => {
    setPreferences({
      goal:        selectedGoal,
      interests:   selectedInterests,
      hours,
      budget,
      groupType,
      pace,
      constraints: [],
    });
    setIsGenerating(true);
    router.push('/generating');
  }, [selectedGoal, selectedInterests, hours, budget, groupType, pace, setPreferences, setIsGenerating]);

  const toggleInterest = useCallback((key: string) => {
    setSelectedInterests((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }, []);

  const isRTL     = dir === 'rtl';
  const fontBold    = isRTL ? 'NotoSansArabic_700Bold' : 'Inter_700Bold';
  const fontRegular = isRTL ? 'NotoSansArabic_400Regular' : 'Inter_400Regular';

  const stepTitles = [
    t('personStep1Title'), t('personStep2Title'), t('personStep3Title'), t('personStep4Title'),
    t('personStep5Title'), t('personStep6Title'), t('personStep7Title'),
  ];
  const stepSubs = [
    t('personStep1Sub'), t('personStep2Sub'), t('personStep3Sub'), t('personStep4Sub'),
    t('personStep5Sub'), t('personStep6Sub'), t('personStep7Sub'),
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.inkDeep} />

      {/* Progress dots */}
      <View style={styles.progressRow}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]}
          />
        ))}
      </View>

      <Text style={[styles.stepLabel, { fontFamily: fontRegular }]}>
        {t('personStepOf', { current: String(step + 1), total: String(TOTAL_STEPS) })}
      </Text>

      <Animated.View style={[styles.contentArea, animatedStyle]}>
        <View style={styles.stepHeader}>
          <Text style={[styles.stepTitle, { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' }]}>
            {stepTitles[step]}
          </Text>
          <Text style={[styles.stepSub, { fontFamily: fontRegular, textAlign: isRTL ? 'right' : 'left' }]}>
            {stepSubs[step]}
          </Text>
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 && (
            <StepGoal
              selected={selectedGoal}
              onSelect={setSelectedGoal}
              t={t}
              fontBold={fontBold}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          )}
          {step === 1 && (
            <StepInterests
              selected={selectedInterests}
              onToggle={toggleInterest}
              t={t}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          )}
          {step === 2 && (
            <StepTime
              hours={hours}
              onDecrease={() => setHours((h) => Math.max(1, h - 1))}
              onIncrease={() => setHours((h) => Math.min(12, h + 1))}
              t={t}
              fontBold={fontBold}
              fontRegular={fontRegular}
            />
          )}
          {step === 3 && (
            <StepBudget
              selected={budget}
              onSelect={setBudget}
              t={t}
              fontBold={fontBold}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          )}
          {step === 4 && (
            <StepGroup
              selected={groupType}
              onSelect={setGroupType}
              t={t}
              fontBold={fontBold}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          )}
          {step === 5 && (
            <StepPace
              selected={pace}
              onSelect={setPace}
              t={t}
              fontBold={fontBold}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          )}
          {step === 6 && (
            <StepSummary
              goal={selectedGoal}
              budget={budget}
              hours={hours}
              pace={pace}
              groupType={groupType}
              interests={selectedInterests}
              onGenerate={handleGenerate}
              t={t}
              fontBold={fontBold}
              fontRegular={fontRegular}
              isRTL={isRTL}
            />
          )}
        </ScrollView>
      </Animated.View>

      {/* Bottom Nav */}
      <View style={[styles.bottomNav, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {step > 0 ? (
          <Pressable style={styles.backBtn} onPress={goBack} hitSlop={HIT_SLOP} accessibilityRole="button">
            {isRTL
              ? <ChevronRight size={20} color={Colors.textSecondary} />
              : <ChevronLeft  size={20} color={Colors.textSecondary} />}
            <Text style={[styles.backBtnText, { fontFamily: fontRegular }]}>{t('personBack')}</Text>
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}

        {step < TOTAL_STEPS - 1 && (
          <Pressable
            style={[styles.nextBtn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            onPress={goNext}
            accessibilityRole="button"
          >
            <Text style={[styles.nextBtnText, { fontFamily: fontBold }]}>{t('personContinue')}</Text>
            {isRTL
              ? <ChevronLeft  size={18} color={Colors.inkDeep} />
              : <ChevronRight size={18} color={Colors.inkDeep} />}
          </Pressable>
        )}
      </View>
    </View>
  );
}

// ============================================================
// Step 1 — Goal Picker
// ============================================================
function StepGoal({
  selected, onSelect, t, fontBold, fontRegular, isRTL,
}: {
  selected: TravelGoal;
  onSelect: (g: TravelGoal) => void;
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  return (
    <View style={goalStyles.grid}>
      {GOAL_OPTIONS.map((opt) => {
        const isSelected = selected === opt.id;
        const Icon = opt.Icon;
        return (
          <Pressable
            key={opt.id}
            style={[goalStyles.tile, isSelected && goalStyles.tileSelected]}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <Icon size={26} color={isSelected ? Colors.goldLight : Colors.sand} strokeWidth={1.8} style={goalStyles.tileIcon} />
            <Text
              style={[
                goalStyles.tileTitle,
                { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' },
                isSelected && goalStyles.tileTitleSelected,
              ]}
            >
              {t(opt.titleKey)}
            </Text>
            <Text
              style={[
                goalStyles.tileDesc,
                { fontFamily: fontRegular, textAlign: isRTL ? 'right' : 'left' },
              ]}
              numberOfLines={2}
            >
              {t(opt.descKey)}
            </Text>
            {isSelected && (
              <View style={goalStyles.checkBadge}>
                <CheckCircle2 size={16} color={Colors.goldLight} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const goalStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.px2,
  },
  tile: {
    width: (SCREEN_W - Spacing.px6 * 2 - Spacing.px2) / 2,
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.inkBorder,
    padding: Spacing.px4,
    minHeight: 110,
    position: 'relative',
  },
  tileSelected: {
    borderColor: Colors.emerald,
    backgroundColor: Colors.emeraldSurface,
  },
  tileIcon: {
    marginBottom: Spacing.px1,
  },
  tileTitle: {
    fontSize: Typography.size.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.semibold,
    marginBottom: 2,
  },
  tileTitleSelected: {
    color: Colors.emeraldLight,
  },
  tileDesc: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    lineHeight: Typography.size.xs * Typography.leading.normal,
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
});

// ============================================================
// Step 2 — Interests
// ============================================================
function StepInterests({
  selected, onToggle, t, fontRegular, isRTL,
}: {
  selected: string[];
  onToggle: (key: string) => void;
  t: (key: string) => string;
  fontRegular: string;
  isRTL: boolean;
}) {
  return (
    <View style={interestStyles.grid}>
      {INTEREST_KEYS.map((key) => {
        const isSelected = selected.includes(key);
        return (
          <Pressable
            key={key}
            style={[interestStyles.chip, isSelected && interestStyles.chipSelected]}
            onPress={() => onToggle(key)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
          >
            <Text
              style={[
                interestStyles.chipText,
                { fontFamily: fontRegular },
                isSelected && interestStyles.chipTextSelected,
              ]}
            >
              {t(key)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const interestStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.px2,
  },
  chip: {
    paddingHorizontal: Spacing.px4,
    paddingVertical: Spacing.px2,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.inkBorder,
    backgroundColor: Colors.inkMid,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipSelected: {
    borderColor: Colors.emerald,
    backgroundColor: Colors.emeraldSurface,
  },
  chipText: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.weight.medium,
  },
  chipTextSelected: {
    color: Colors.emeraldLight,
  },
});

// ============================================================
// Step 3 — Available Time
// ============================================================
function StepTime({
  hours, onDecrease, onIncrease, t, fontBold, fontRegular,
}: {
  hours: number;
  onDecrease: () => void;
  onIncrease: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  fontBold: string;
  fontRegular: string;
}) {
  return (
    <View style={timeStyles.container}>
      <View style={timeStyles.card}>
        <Clock size={32} color={Colors.emerald} />
        <View style={timeStyles.controls}>
          <Pressable
            style={[timeStyles.adjBtn, hours <= 1 && timeStyles.adjBtnDisabled]}
            onPress={onDecrease}
            disabled={hours <= 1}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
          >
            <Minus size={24} color={hours <= 1 ? Colors.textMuted : Colors.textPrimary} />
          </Pressable>

          <View style={timeStyles.valueWrap}>
            <Text style={[timeStyles.valueNumber, { fontFamily: fontBold }]}>{hours}</Text>
            <Text style={[timeStyles.valueSuffix, { fontFamily: fontRegular }]}>{t('hoursSuffix')}</Text>
          </View>

          <Pressable
            style={[timeStyles.adjBtn, hours >= 12 && timeStyles.adjBtnDisabled]}
            onPress={onIncrease}
            disabled={hours >= 12}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
          >
            <Plus size={24} color={hours >= 12 ? Colors.textMuted : Colors.textPrimary} />
          </Pressable>
        </View>

        <View style={timeStyles.barTrack}>
          <View style={[timeStyles.barFill, { width: `${(hours / 12) * 100}%` as unknown as number }]} />
        </View>
        <Text style={[timeStyles.barLabel, { fontFamily: fontRegular }]}>
          {t('hoursLabel', { n: String(hours) })}
        </Text>
      </View>
    </View>
  );
}

const timeStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.px8,
  },
  card: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px8,
    alignItems: 'center',
    width: '100%',
    gap: Spacing.px4,
    ...Shadow.md,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.px8,
  },
  adjBtn: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    backgroundColor: Colors.inkLight,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjBtnDisabled: {
    opacity: 0.4,
  },
  valueWrap: {
    alignItems: 'center',
    minWidth: 80,
  },
  valueNumber: {
    fontSize: 72,
    color: Colors.emerald,
    lineHeight: 80,
  },
  valueSuffix: {
    fontSize: Typography.size.md,
    color: Colors.textSecondary,
  },
  barTrack: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.emerald,
    borderRadius: Radius.full,
  },
  barLabel: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
});

// ============================================================
// Step 4 — Budget
// ============================================================
function StepBudget({
  selected, onSelect, t, fontBold, fontRegular, isRTL,
}: {
  selected: BudgetTier;
  onSelect: (b: BudgetTier) => void;
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  return (
    <View style={budgetStyles.container}>
      {BUDGET_OPTIONS.map((opt) => {
        const isSelected = selected === opt.id;
        const Icon = opt.Icon;
        return (
          <Pressable
            key={opt.id}
            style={[
              budgetStyles.tile,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
              isSelected && budgetStyles.tileSelected,
            ]}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <Icon size={24} color={isSelected ? Colors.goldLight : Colors.sand} strokeWidth={1.8} />
            <Text
              style={[
                budgetStyles.label,
                { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' },
                isSelected && budgetStyles.labelSelected,
              ]}
            >
              {t(opt.titleKey)}
            </Text>
            {isSelected && <CheckCircle2 size={20} color={Colors.goldLight} style={budgetStyles.checkIcon} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const budgetStyles = StyleSheet.create({
  container: {
    gap: Spacing.px3,
  },
  tile: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.inkBorder,
    padding: Spacing.px4,
    minHeight: 64,
    alignItems: 'center',
    gap: Spacing.px3,
  },
  tileSelected: {
    borderColor: Colors.emerald,
    backgroundColor: Colors.emeraldSurface,
  },
  label: {
    fontSize: Typography.size.base,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.semibold,
    flex: 1,
  },
  labelSelected: {
    color: Colors.emeraldLight,
  },
  checkIcon: {
    marginStart: 'auto' as unknown as number,
  },
});

// ============================================================
// Step 5 — Group Type
// ============================================================
function StepGroup({
  selected, onSelect, t, fontBold, fontRegular, isRTL,
}: {
  selected: GroupType;
  onSelect: (g: GroupType) => void;
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  return (
    <View style={groupStyles.grid}>
      {GROUP_OPTIONS.map((opt) => {
        const isSelected = selected === opt.id;
        const Icon = opt.Icon;
        return (
          <Pressable
            key={opt.id}
            style={[groupStyles.tile, isSelected && groupStyles.tileSelected]}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <Icon size={32} color={isSelected ? Colors.goldLight : Colors.sand} strokeWidth={1.8} />
            <Text
              style={[
                groupStyles.label,
                { fontFamily: fontBold },
                isSelected && groupStyles.labelSelected,
              ]}
            >
              {t(opt.titleKey)}
            </Text>
            {isSelected && (
              <View style={groupStyles.checkBadge}>
                <CheckCircle2 size={14} color={Colors.goldLight} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const groupStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.px3,
  },
  tile: {
    width: (SCREEN_W - Spacing.px6 * 2 - Spacing.px3) / 2,
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.inkBorder,
    minHeight: 100,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    position: 'relative',
  },
  tileSelected: {
    borderColor: Colors.emerald,
    backgroundColor: Colors.emeraldSurface,
  },
  label: {
    fontSize: Typography.size.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.semibold,
  },
  labelSelected: {
    color: Colors.emeraldLight,
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
});

// ============================================================
// Step 6 — Travel Pace
// ============================================================
function StepPace({
  selected, onSelect, t, fontBold, fontRegular, isRTL,
}: {
  selected: TravelPace;
  onSelect: (p: TravelPace) => void;
  t: (key: string) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  return (
    <View style={paceStyles.container}>
      {PACE_OPTIONS.map((opt) => {
        const isSelected = selected === opt.id;
        return (
          <Pressable
            key={opt.id}
            style={[
              paceStyles.tile,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
              isSelected && paceStyles.tileSelected,
            ]}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <View style={[paceStyles.indicator, isSelected && paceStyles.indicatorActive]} />
            <View style={paceStyles.textArea}>
              <Text
                style={[
                  paceStyles.tileTitle,
                  { fontFamily: fontBold, textAlign: isRTL ? 'right' : 'left' },
                  isSelected && paceStyles.titleSelected,
                ]}
              >
                {t(opt.titleKey)}
              </Text>
              <Text
                style={[
                  paceStyles.tileDesc,
                  { fontFamily: fontRegular, textAlign: isRTL ? 'right' : 'left' },
                ]}
              >
                {t(opt.descKey)}
              </Text>
            </View>
            {isSelected && <CheckCircle2 size={20} color={Colors.emerald} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const paceStyles = StyleSheet.create({
  container: {
    gap: Spacing.px3,
  },
  tile: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.inkBorder,
    padding: Spacing.px4,
    minHeight: 76,
    alignItems: 'center',
    gap: Spacing.px3,
  },
  tileSelected: {
    borderColor: Colors.emerald,
    backgroundColor: Colors.emeraldSurface,
  },
  indicator: {
    width: 12,
    height: 12,
    borderRadius: Radius.full,
    backgroundColor: Colors.inkBorder,
    marginTop: 2,
    flexShrink: 0,
  },
  indicatorActive: {
    backgroundColor: Colors.emerald,
  },
  textArea: {
    flex: 1,
    gap: 2,
  },
  tileTitle: {
    fontSize: Typography.size.base,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.semibold,
  },
  titleSelected: {
    color: Colors.emeraldLight,
  },
  tileDesc: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
});

// ============================================================
// Step 7 — Summary + Generate
// ============================================================
function StepSummary({
  goal, budget, hours, pace, groupType, interests, onGenerate, t, fontBold, fontRegular, isRTL,
}: {
  goal: TravelGoal;
  budget: BudgetTier;
  hours: number;
  pace: TravelPace;
  groupType: GroupType;
  interests: string[];
  onGenerate: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  fontBold: string;
  fontRegular: string;
  isRTL: boolean;
}) {
  const goalKey    = `goal${goal.charAt(0).toUpperCase()}${goal.slice(1)}`;
  const budgetKey  = `budget${budget.charAt(0).toUpperCase()}${budget.slice(1)}`;
  const paceKeyMap: Record<TravelPace, string> = { relaxed: 'paceSlow', balanced: 'paceBalance', intensive: 'paceFast' };
  const groupKey   = `group${groupType.charAt(0).toUpperCase()}${groupType.slice(1)}`;

  const summaryChips: Array<{ label: string; icon: React.ReactNode }> = [
    { label: t(goalKey),   icon: <Compass size={14} color={Colors.emerald} /> },
    { label: t(budgetKey), icon: <Wallet  size={14} color={Colors.emerald} /> },
    { label: t('hoursLabel', { n: String(hours) }), icon: <Clock size={14} color={Colors.emerald} /> },
    { label: t(paceKeyMap[pace]), icon: <Zap   size={14} color={Colors.emerald} /> },
    { label: t(groupKey),  icon: <Users   size={14} color={Colors.emerald} /> },
  ];

  return (
    <View style={summaryStyles.container}>
      <View style={summaryStyles.chipsRow}>
        {summaryChips.map((chip, i) => (
          <View key={i} style={[summaryStyles.chip, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {chip.icon}
            <Text style={[summaryStyles.chipText, { fontFamily: fontRegular }]}>{chip.label}</Text>
          </View>
        ))}
      </View>

      {interests.length > 0 && (
        <View style={summaryStyles.interestSection}>
          <View style={[summaryStyles.interestRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Star size={14} color={Colors.sand} />
            <Text style={[summaryStyles.interestTitle, { fontFamily: fontBold }]}>
              {interests.length} {isRTL ? 'اهتمامات مختارة' : 'interests selected'}
            </Text>
          </View>
          <View style={summaryStyles.interestChips}>
            {interests.slice(0, 5).map((k) => (
              <View key={k} style={summaryStyles.interestChip}>
                <Text style={[summaryStyles.interestChipText, { fontFamily: fontRegular }]}>{t(k)}</Text>
              </View>
            ))}
            {interests.length > 5 && (
              <View style={summaryStyles.interestChip}>
                <Text style={[summaryStyles.interestChipText, { fontFamily: fontRegular }]}>
                  +{interests.length - 5}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      <View style={summaryStyles.sparkleRow}>
        <Compass size={48} color={Colors.goldLight} />
        <Text style={[summaryStyles.readyText, { fontFamily: fontBold, textAlign: 'center' }]}>
          {isRTL ? 'رحلتك جاهزة للإنشاء' : 'Your trip is ready to generate'}
        </Text>
        <Text style={[summaryStyles.readySub, { fontFamily: fontRegular, textAlign: 'center' }]}>
          {isRTL
            ? 'سيبني الذكاء الاصطناعي خطة مخصصة لك في ثوانٍ'
            : 'AI will build a tailored plan for you in seconds'}
        </Text>
      </View>

      <Pressable
        style={[summaryStyles.generateBtn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        onPress={onGenerate}
        accessibilityRole="button"
      >
        <Text style={[summaryStyles.generateText, { fontFamily: fontBold }]}>{t('personGenerate')}</Text>
        <ArrowRight size={20} color={Colors.inkDeep} />
      </Pressable>
    </View>
  );
}

const summaryStyles = StyleSheet.create({
  container: {
    gap: Spacing.px5,
    paddingBottom: Spacing.px8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.px2,
  },
  chip: {
    paddingHorizontal: Spacing.px3,
    paddingVertical: 8,
    backgroundColor: Colors.emeraldSurface,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.emeraldMuted,
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
  },
  chipText: {
    fontSize: Typography.size.sm,
    color: Colors.emeraldLight,
    fontWeight: Typography.weight.medium,
  },
  interestSection: {
    backgroundColor: Colors.inkMid,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    padding: Spacing.px4,
    gap: Spacing.px2,
  },
  interestRow: {
    alignItems: 'center',
    gap: Spacing.px2,
  },
  interestTitle: {
    fontSize: Typography.size.sm,
    color: Colors.sand,
  },
  interestChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestChip: {
    paddingHorizontal: Spacing.px3,
    paddingVertical: 4,
    backgroundColor: Colors.inkLight,
    borderRadius: Radius.full,
  },
  interestChipText: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  sparkleRow: {
    alignItems: 'center',
    gap: Spacing.px3,
    paddingVertical: Spacing.px4,
  },
  readyText: {
    fontSize: Typography.size.xl,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
  },
  readySub: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.size.sm * Typography.leading.relaxed,
  },
  generateBtn: {
    backgroundColor: Colors.emerald,
    borderRadius: Radius.lg,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    ...Shadow.emerald,
  },
  generateText: {
    fontSize: Typography.size.md,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
});

// ============================================================
// Root StyleSheet
// ============================================================
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.inkDeep,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 52,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.px6,
    marginBottom: Spacing.px2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.inkBorder,
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.emerald,
  },
  dotDone: {
    backgroundColor: Colors.emeraldMuted,
  },
  stepLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.px4,
  },
  contentArea: {
    flex: 1,
  },
  stepHeader: {
    paddingHorizontal: Spacing.px6,
    marginBottom: Spacing.px4,
    gap: 4,
  },
  stepTitle: {
    fontSize: Typography.size.xl,
    color: Colors.textPrimary,
    fontWeight: Typography.weight.bold,
    lineHeight: Typography.size.xl * Typography.leading.snug,
  },
  stepSub: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.size.sm * Typography.leading.normal,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.px6,
    paddingBottom: Spacing.px8,
  },
  bottomNav: {
    paddingHorizontal: Spacing.px6,
    paddingBottom: Platform.OS === 'ios' ? 36 : Spacing.px6,
    paddingTop: Spacing.px4,
    borderTopWidth: 1,
    borderTopColor: Colors.inkBorder,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: Spacing.px3,
  },
  backBtnText: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
  },
  nextBtn: {
    backgroundColor: Colors.emerald,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.px6,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadow.emerald,
  },
  nextBtnText: {
    fontSize: Typography.size.base,
    color: Colors.inkDeep,
    fontWeight: Typography.weight.bold,
  },
});
