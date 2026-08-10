// ============================================================
// RAHHAL | رحّال — Design Tokens
// ============================================================

export const Colors = {
  // Saudi Emerald — Primary
  emeraldDeep:    '#006C4C',
  emerald:        '#006C4C',
  emeraldLight:   '#0B8F6A',
  emeraldMuted:   '#12352E',
  emeraldSurface: '#10251F',
  gold:           '#D4AF37',
  goldLight:      '#F0C85A',
  goldMuted:      '#B8922E',
  goldSurface:    '#2B2618',
  goldBorder:     '#5E4B1F',

  // Sand & Stone — Saudi Warmth
  duneGold:       '#D8C09D',
  sand:           '#C9B58C',
  sandLight:      '#EFE2C4',
  stone:          '#9C8870',
  stoneDark:      '#6E5D4A',
  clay:           '#5A4434',

  // Dark Surfaces — Desert Night
  inkDeep:        '#171814',
  inkBase:        '#14201D',
  inkMid:         '#22241F',
  inkLight:       '#2A2A24',
  inkBorder:      '#3A3528',

  // Text
  textPrimary:    '#F4EFE4',
  textSecondary:  '#C9BDA6',
  textMuted:      '#8C806A',
  textInverse:    '#171814',

  // Amber — Alerts / Dynamic Adapt
  amber:          '#D4AF37',
  amberLight:     '#F0C85A',
  amberSurface:   '#2B2618',
  amberBorder:    '#5E4B1F',

  // Red Sea — Coastal accent
  coastal:        '#287D8E',
  coastalLight:   '#56A9B6',

  // Utility
  white:          '#FFFFFF',
  black:          '#000000',
  transparent:    'transparent',

  // Overlay
  overlay:        'rgba(23, 24, 20, 0.84)',
  overlayLight:   'rgba(23, 24, 20, 0.48)',
} as const;

export const Typography = {
  // Font families
  fontAr:   'NotoSansArabic',
  fontArBold: 'NotoSansArabic_700Bold',
  fontEn:   'Inter',
  fontEnBold: 'Inter_700Bold',

  // Scale
  size: {
    xs:   11,
    sm:   13,
    base: 15,
    md:   17,
    lg:   20,
    xl:   24,
    xxl:  28,
    hero: 34,
  },

  // Weight
  weight: {
    regular: '400' as const,
    medium:  '500' as const,
    semibold:'600' as const,
    bold:    '700' as const,
    black:   '800' as const,
  },

  // Line height multipliers
  leading: {
    tight:   1.2,
    snug:    1.35,
    normal:  1.5,
    relaxed: 1.7,
  },
} as const;

export const Spacing = {
  px1:  4,
  px2:  8,
  px3:  12,
  px4:  16,
  px5:  20,
  px6:  24,
  px8:  32,
  px10: 40,
  px12: 48,
  px16: 64,
} as const;

export const Radius = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 32,
  full: 999,
} as const;

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 10,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 20,
    elevation: 12,
  },
  emerald: {
    shadowColor: '#006C4C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 8,
  },
  amber: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 8,
  },
  gold: {
    shadowColor: '#D8C09D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

export const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;
