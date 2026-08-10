// ============================================================
// RAHHAL | رحّال — Shared UI Components
// ============================================================

import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  type ViewStyle,
  type TextStyle,
  type PressableProps,
} from 'react-native';
import { Colors, Spacing, Radius, Typography, Shadow, HIT_SLOP } from '../constants/tokens';

// ---- RahhalText ----
interface RahhalTextProps {
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
  lang?: 'ar' | 'en';
  size?: keyof typeof Typography.size;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold' | 'black';
  color?: string;
  numberOfLines?: number;
  textAlign?: 'left' | 'right' | 'center' | 'auto';
  accessibilityLabel?: string;
}

export function RahhalText({
  children, style, lang = 'en', size = 'base',
  weight = 'regular', color, numberOfLines, textAlign, accessibilityLabel,
}: RahhalTextProps) {
  const fontFamily = getFontFamily(lang, weight);
  const fontSize = Typography.size[size];
  const lineHeight = Math.ceil(fontSize * (lang === 'ar' ? 1.52 : 1.35));
  return (
    <Text
      style={[
        {
          fontFamily,
          fontSize,
          lineHeight,
          color: color ?? Colors.textPrimary,
          textAlign: textAlign ?? (lang === 'ar' ? 'right' : 'left'),
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </Text>
  );
}

function getFontFamily(lang: 'ar' | 'en', weight: string): string {
  if (lang === 'ar') {
    if (weight === 'bold' || weight === 'black') return 'NotoSansArabic_700Bold';
    if (weight === 'semibold') return 'NotoSansArabic_600SemiBold';
    if (weight === 'medium') return 'NotoSansArabic_500Medium';
    return 'NotoSansArabic_400Regular';
  }
  if (weight === 'black') return 'Inter_800ExtraBold';
  if (weight === 'bold') return 'Inter_700Bold';
  if (weight === 'semibold') return 'Inter_600SemiBold';
  if (weight === 'medium') return 'Inter_500Medium';
  return 'Inter_400Regular';
}

// ---- PrimaryButton ----
interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'amber' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: boolean;
  lang?: 'ar' | 'en';
  style?: ViewStyle;
  fullWidth?: boolean;
}

export function RahhalButton({
  label, variant = 'primary', size = 'md', loading = false,
  icon, iconRight = false, lang = 'en', style, fullWidth = true,
  disabled, ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const bgColor = {
    primary:   Colors.duneGold,
    secondary: Colors.inkLight,
    ghost:     Colors.transparent,
    amber:     Colors.duneGold,
    danger:    '#C0392B',
  }[variant];

  const textColor = {
    primary:   Colors.inkBase,
    secondary: Colors.textPrimary,
    ghost:     Colors.textSecondary,
    amber:     Colors.textInverse,
    danger:    Colors.textPrimary,
  }[variant];

  const height = { sm: 40, md: 52, lg: 58 }[size];
  const fontSize = { sm: Typography.size.sm, md: Typography.size.base, lg: Typography.size.md }[size];

  return (
    <Pressable
      {...rest}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: isDisabled ? Colors.inkLight : bgColor,
          height,
          opacity: pressed ? 0.82 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
          width: fullWidth ? '100%' : undefined,
          borderWidth: variant === 'ghost' ? 1 : 0,
          borderColor: variant === 'ghost' ? Colors.inkBorder : undefined,
          ...(variant === 'primary' ? Shadow.gold : {}),
          ...(variant === 'amber' ? Shadow.amber : {}),
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={HIT_SLOP}
    >
      <View style={[styles.btnInner, { flexDirection: iconRight ? 'row-reverse' : 'row' }]}>
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <>
            {icon && <View style={styles.btnIcon}>{icon}</View>}
            <RahhalText
              lang={lang}
              weight="bold"
              color={isDisabled ? Colors.textMuted : textColor}
              style={{ fontSize }}
            >
              {label}
            </RahhalText>
          </>
        )}
      </View>
    </Pressable>
  );
}

// ---- Chip ----
interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  lang?: 'ar' | 'en';
  icon?: React.ReactNode;
}

export function Chip({ label, selected = false, onPress, lang = 'en', icon }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        { opacity: pressed ? 0.8 : 1 },
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      hitSlop={HIT_SLOP}
    >
      {icon && <View style={styles.chipIcon}>{icon}</View>}
      <RahhalText
        lang={lang}
        size="sm"
        weight={selected ? 'semibold' : 'regular'}
        color={selected ? Colors.duneGold : Colors.textSecondary}
      >
        {label}
      </RahhalText>
    </Pressable>
  );
}

// ---- Section Header ----
interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
  lang?: 'ar' | 'en';
}

export function SectionHeader({ title, action, lang = 'en' }: SectionHeaderProps) {
  return (
    <View style={[styles.sectionHeader, { flexDirection: lang === 'ar' ? 'row-reverse' : 'row' }]}>
      <RahhalText lang={lang} size="md" weight="bold">{title}</RahhalText>
      {action && (
        <Pressable onPress={action.onPress} hitSlop={HIT_SLOP}>
          <RahhalText lang={lang} size="sm" color={Colors.duneGold}>{action.label}</RahhalText>
        </Pressable>
      )}
    </View>
  );
}

// ---- Divider ----
export function Divider({ color = Colors.inkBorder, marginV = Spacing.px3 }: { color?: string; marginV?: number }) {
  return <View style={{ height: 1, backgroundColor: color, marginVertical: marginV }} />;
}

// ---- Empty State ----
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
  lang?: 'ar' | 'en';
}

export function EmptyState({ icon, title, subtitle, action, lang = 'en' }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      {icon && <View style={styles.emptyIcon}>{icon}</View>}
      <RahhalText lang={lang} size="md" weight="semibold" textAlign="center" style={styles.emptyTitle}>
        {title}
      </RahhalText>
      {subtitle && (
        <RahhalText lang={lang} size="sm" color={Colors.textMuted} textAlign="center">
          {subtitle}
        </RahhalText>
      )}
      {action && (
        <View style={{ marginTop: Spacing.px4 }}>
          <RahhalButton label={action.label} onPress={action.onPress} lang={lang} size="sm" fullWidth={false} />
        </View>
      )}
    </View>
  );
}

// ---- Loading Screen ----
export function LoadingScreen({ label }: { label?: string }) {
  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator size="large" color={Colors.duneGold} />
      {label && (
        <RahhalText size="sm" color={Colors.textMuted} style={{ marginTop: Spacing.px3 }}>
          {label}
        </RahhalText>
      )}
    </View>
  );
}

// ---- Badge ----
export function Badge({ label, color = Colors.duneGold, textColor = Colors.textInverse }: { label: string; color?: string; textColor?: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

// ---- Styles ----
const styles = StyleSheet.create({
  btn: {
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  btnInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.px2,
    paddingHorizontal: Spacing.px5,
  },
  btnIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.px1,
    paddingHorizontal: Spacing.px3,
    paddingVertical: Spacing.px2,
    borderRadius: Radius.full,
    backgroundColor: Colors.inkLight,
    borderWidth: 1,
    borderColor: Colors.inkBorder,
    minHeight: 36,
  },
  chipSelected: {
    backgroundColor: 'rgba(216,192,157,0.14)',
    borderColor: Colors.duneGold + '88',
  },
  chipIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.px3,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.px8,
    paddingVertical: Spacing.px12,
    gap: Spacing.px2,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.goldSurface,
    borderWidth: 1,
    borderColor: Colors.duneGold + '66',
    marginBottom: Spacing.px3,
  },
  emptyTitle: {
    marginBottom: Spacing.px2,
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.inkDeep,
  },
  badge: {
    paddingHorizontal: Spacing.px2,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
});
