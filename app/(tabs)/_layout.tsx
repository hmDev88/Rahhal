// ============================================================
// RAHHAL | رحّال — Tab Navigation Layout
// ============================================================

import { Tabs } from 'expo-router';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compass, Route, Map, Luggage, Navigation2 } from 'lucide-react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../localization';
import { Colors, Spacing, Typography, HIT_SLOP } from '../../constants/tokens';
import { RahhalLogo } from '../../components/RahhalLogo';

type TabName = 'discover' | 'plan' | 'itinerary' | 'trips' | 'companion';
const TAB_BACKGROUND = '#121212';

function TabBar({ state, descriptors, navigation }: any) {
  const lang = useAppStore((s) => s.lang);
  const { t, dir } = useTranslation(lang);
  const insets = useSafeAreaInsets();

  const tabs: Array<{ name: TabName; label: string; Icon: any }> = dir === 'rtl'
    ? [
        { name: 'companion', label: t('navCompanion'), Icon: Navigation2 },
        { name: 'trips',     label: t('navTrips'),     Icon: Luggage },
        { name: 'itinerary', label: t('navItinerary'), Icon: Map },
        { name: 'plan',      label: t('navPlan'),      Icon: Route },
        { name: 'discover',  label: t('navDiscover'),  Icon: Compass },
      ]
    : [
        { name: 'discover',  label: t('navDiscover'),  Icon: Compass },
        { name: 'plan',      label: t('navPlan'),      Icon: Route },
        { name: 'itinerary', label: t('navItinerary'), Icon: Map },
        { name: 'trips',     label: t('navTrips'),     Icon: Luggage },
        { name: 'companion', label: t('navCompanion'), Icon: Navigation2 },
      ];

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, Spacing.px3) }]}>
      {tabs.map((tab) => {
        const routeIndex = state.routes.findIndex((r: any) => r.name === tab.name);
        const isFocused = state.index === routeIndex;
        const { Icon } = tab;

        return (
          <Pressable
            key={tab.name}
            onPress={() => navigation.navigate(tab.name)}
            style={({ pressed }) => [
              styles.tabItem,
              {
                opacity: pressed ? 0.78 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={tab.label}
            hitSlop={HIT_SLOP}
          >
            {isFocused && <View style={styles.tabIndicator} />}
            <Icon
              size={22}
              color={isFocused ? Colors.duneGold : Colors.textMuted}
              strokeWidth={isFocused ? 2 : 1.5}
            />
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isFocused ? Colors.duneGold : Colors.textMuted,
                  fontFamily: lang === 'ar' ? 'NotoSansArabic_600SemiBold' : 'Inter_600SemiBold',
                  fontWeight: isFocused ? '600' : '400',
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function AppHeader() {
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);
  const { t } = useTranslation(lang);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
      {/* Wordmark */}
      <View style={styles.headerBrand}>
        <RahhalLogo size={28} color={Colors.gold} showBackground={false} />
        <Text
          style={[
            styles.headerWordmark,
            { fontFamily: lang === 'ar' ? 'NotoSansArabic_700Bold' : 'Inter_700Bold' },
          ]}
        >
          {lang === 'ar' ? 'رحّال' : 'RAHHAL'}
        </Text>
      </View>

      {/* Language toggle */}
      <Pressable
        onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        style={styles.langToggle}
        accessibilityRole="button"
        accessibilityLabel={t('switchLang')}
      >
        <Text style={[styles.langLabel, { fontFamily: lang === 'ar' ? 'Inter_600SemiBold' : 'NotoSansArabic_600SemiBold' }]}>
          {t('switchLang')}
        </Text>
      </Pressable>
    </View>
  );
}

export default function TabLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: TAB_BACKGROUND }}>
      <AppHeader />
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="discover" />
        <Tabs.Screen name="plan" />
        <Tabs.Screen name="itinerary" />
        <Tabs.Screen name="trips" />
        <Tabs.Screen name="companion" />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.px5,
    paddingBottom: Spacing.px2,
    backgroundColor: 'rgba(23,24,20,0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.22)',
    zIndex: 10,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerWordmark: {
    fontSize: Typography.size.base,
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  langToggle: {
    paddingHorizontal: Spacing.px3,
    paddingVertical: 5,
    backgroundColor: 'rgba(42,42,36,0.82)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
    minHeight: 32,
    justifyContent: 'center',
  },
  langLabel: {
    fontSize: Typography.size.sm,
    color: Colors.duneGold,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: TAB_BACKGROUND,
    borderTopWidth: 1,
    borderTopColor: 'rgba(212,175,55,0.22)',
    paddingTop: Spacing.px2,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.px2,
    paddingBottom: Spacing.px1,
    minHeight: 56,
    gap: 4,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: 0,
    width: 24,
    height: 2,
    backgroundColor: Colors.duneGold,
    borderRadius: 1,
  },
  tabLabel: {
    fontSize: 10,
  },
});
