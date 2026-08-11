// ============================================================
// RAHHAL | رحّال — Global Zustand Store
// ============================================================

import { create } from 'zustand';
import { I18nManager } from 'react-native';
import type {
  Language, UserPreferences, Stop, Itinerary,
  SmartBellEvent, AdaptEvent, TravelGoal, CompletedTrip,
} from '../types';
import {
  createMockItinerary, MOCK_SMART_BELL, MOCK_ADAPT_EVENT,
} from '../data/mockData';
import {
  confirmAlternativeStopOnBackend,
  fetchSmartBellFromBackend,
  generateItineraryFromBackend,
  fetchPlanningStepConfigFromBackend,
  fetchAlternativeStopFromBackend,
} from '../services/api.service';

const DEFAULT_PREFERENCES: UserPreferences = {
  city:               'riyadh',
  goal:               'culture',
  interests:          [],
  budget:             'mid',
  pace:               'balanced',
  groupType:          'solo',
  hours:              5,
  constraints:        [],
};

const DEFAULT_ITINERARY = createMockItinerary(DEFAULT_PREFERENCES);

const DEFAULT_START_MINUTES = 16 * 60;

function parseClockMinutes(value: string): number {
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return DEFAULT_START_MINUTES;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  const hour24 = period === 'PM' && hour !== 12 ? hour + 12 : period === 'AM' && hour === 12 ? 0 : hour;
  return hour24 * 60 + minute;
}

function parseDurationMinutes(value?: string): number {
  if (!value) return 0;
  const hourMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)/i);
  const minuteMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)/i);
  if (hourMatch || minuteMatch) {
    const hours = hourMatch ? Number(hourMatch[1]) * 60 : 0;
    const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;
    return Math.round(hours + minutes);
  }
  const numericMatch = value.match(/(\d+(?:\.\d+)?)/);
  if (!numericMatch) return 0;
  const amount = Number(numericMatch[1]);
  return /hr|hour/i.test(value) ? Math.round(amount * 60) : Math.round(amount);
}

function formatClock(totalMinutes: number): string {
  const dayMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(dayMinutes / 60);
  const minute = dayMinutes % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

function toArabicDigits(value: string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return value.replace(/\d/g, (digit) => digits[Number(digit)]);
}

function getStopBlockMinutes(stop: Stop, index: number, total: number): number {
  const travelMinutes = index < total - 1
    ? parseDurationMinutes(stop.travelToNext?.en)
    : 0;
  return parseDurationMinutes(stop.duration.en) + travelMinutes;
}

function formatTotalDuration(stops: Stop[]): { ar: string; en: string } {
  const totalMinutes = stops.reduce((sum, stop, index) => sum + getStopBlockMinutes(stop, index, stops.length), 0);
  const hours = totalMinutes / 60;
  const label = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return {
    ar: `${toArabicDigits(label)} ساعات`,
    en: `${label} hours`,
  };
}

function reflowStops(stops: Stop[]): Stop[] {
  if (!stops.length) return [];
  let cursor = parseClockMinutes(stops[0].arrivalTime);
  return stops.map((stop, index) => {
    const arrivalTime = formatClock(cursor);
    cursor += parseDurationMinutes(stop.duration.en);
    if (index < stops.length - 1) {
      cursor += parseDurationMinutes(stop.travelToNext?.en);
    }
    return { ...stop, arrivalTime };
  });
}

function itineraryPatch(itinerary: Itinerary | null, stops: Stop[]): Itinerary | null {
  if (!itinerary) return null;
  return {
    ...itinerary,
    totalDuration: formatTotalDuration(stops),
    stops,
  };
}

interface AppState {
  // ---- Locale ----
  lang: Language;
  setLang: (lang: Language) => void;

  // ---- Fonts loaded flag ----
  fontsLoaded: boolean;
  setFontsLoaded: (v: boolean) => void;

  // ---- User Preferences ----
  preferences: UserPreferences;
  setPreferences: (prefs: Partial<UserPreferences>) => void;

  // ---- Itinerary ----
  itinerary: Itinerary | null;
  setItinerary: (itin: Itinerary) => void;
  stops: Stop[];                               // derived from itinerary
  addStop: (stop: Stop, atIndex?: number) => void;
  removeStop: (id: string) => void;
  replaceStop: (id: string, replacement: Stop) => void;

  // ---- Generating ----
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;

  // ---- Companion Mode ----
  companionActive: boolean;
  setCompanionActive: (v: boolean) => void;
  currentStopIndex: number;
  setCurrentStopIndex: (idx: number) => void;
  advanceStop: () => void;

  // ---- Smart Bell ----
  smartBellEvent: SmartBellEvent | null;
  showSmartBell: boolean;
  triggerSmartBell: () => void | Promise<void>;
  acceptBell: () => void;
  dismissBell: () => void;
  bellHistory: SmartBellEvent[];

  // ---- Dynamic Adapt ----
  adaptEvent: AdaptEvent | null;
  showAdaptModal: boolean;
  triggerAdapt: () => void;
  acceptAdapt: () => void | Promise<void>;
  dismissAdapt: () => void;

  // ---- Completed Trips (رحلاتي المكتملة) ----
  completedTrips: CompletedTrip[];
  addCompletedTrip: (itin?: Itinerary | null) => void;
  isTripCompleted: (tripId: string) => boolean;

  // ---- Backend API Integration ----
  isLoadingApi: boolean;
  apiError: string | null;
  planningStepTheme: { backgroundColor: string; textureOpacity: number; footerBackgroundColor: string } | null;
  fetchItineraryFromApi: () => Promise<void>;
  fetchPlanningStepConfig: (step: number) => Promise<any>;
  fetchSmartAlternativeStop: (stopId?: string, reason?: string) => Promise<any>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // ---- Locale ----
  lang: 'ar',
  setLang: (lang) => {
    // RTL enforcement — must be before navigation re-renders
    const isRTL = lang === 'ar';
    if (I18nManager.isRTL !== isRTL) {
      I18nManager.forceRTL(isRTL);
    }
    set({ lang });
  },

  // ---- Fonts ----
  fontsLoaded: false,
  setFontsLoaded: (fontsLoaded) => set({ fontsLoaded }),

  // ---- Preferences ----
  preferences: DEFAULT_PREFERENCES,
  setPreferences: (prefs) =>
    set((s) => ({ preferences: { ...s.preferences, ...prefs } })),

  // ---- Itinerary ----
  itinerary: DEFAULT_ITINERARY,
  stops:     DEFAULT_ITINERARY.stops,

  setItinerary: (itin) => {
    const stops = reflowStops(itin.stops);
    set({ itinerary: itineraryPatch(itin, stops), stops, currentStopIndex: 0 });
  },

  addStop: (stop, atIndex) =>
    set((s) => {
      const next = [...s.stops];
      if (atIndex !== undefined) next.splice(atIndex, 0, stop);
      else next.unshift(stop);
      const stops = reflowStops(next);
      return { stops, itinerary: itineraryPatch(s.itinerary, stops) };
    }),

  removeStop: (id) =>
    set((s) => {
      const stops = reflowStops(s.stops.filter((st) => st.id !== id));
      return {
        stops,
        itinerary: itineraryPatch(s.itinerary, stops),
        currentStopIndex: Math.min(s.currentStopIndex, Math.max(stops.length - 1, 0)),
      };
    }),

  replaceStop: (id, replacement) =>
    set((s) => {
      const stops = reflowStops(s.stops.map((st) => (st.id === id ? replacement : st)));
      return { stops, itinerary: itineraryPatch(s.itinerary, stops) };
    }),

  // ---- Generating ----
  isGenerating: false,
  setIsGenerating: (isGenerating) => set({ isGenerating }),

  // ---- Companion ----
  companionActive:   false,
  setCompanionActive: (companionActive) => set({ companionActive }),
  currentStopIndex:  0,
  setCurrentStopIndex: (currentStopIndex) => set({ currentStopIndex }),
  advanceStop: () =>
    set((s) => ({
      currentStopIndex: Math.min(
        s.currentStopIndex + 1,
        s.stops.length - 1
      ),
    })),

  // ---- Smart Bell ----
  smartBellEvent: MOCK_SMART_BELL,
  showSmartBell: false,
  bellHistory: [],

  triggerSmartBell: async () => {
    const itin = get().itinerary;
    const current = get().stops[get().currentStopIndex];

    if (!itin || !current) {
      set({ smartBellEvent: MOCK_SMART_BELL, showSmartBell: true });
      return;
    }

    try {
      const event = await fetchSmartBellFromBackend(itin.id, {
        latitude: current.latitude,
        longitude: current.longitude,
        remainingTimeMinutes: 47,
        currentStopId: current.id,
      });

      if (!event) {
        set({ smartBellEvent: null, showSmartBell: false });
        return;
      }

      set({ smartBellEvent: event, showSmartBell: true });
    } catch (err: any) {
      console.warn('Smart Bell API failed, fallback to mock bell:', err.message);
      set({ smartBellEvent: MOCK_SMART_BELL, showSmartBell: true });
    }
  },

  acceptBell: () => {
    const ev = get().smartBellEvent;
    if (!ev) return;
    get().addStop(ev.spot, get().currentStopIndex + 1);
    set((s) => ({
      showSmartBell: false,
      bellHistory: [...s.bellHistory, { ...ev, accepted: true }],
    }));
  },

  dismissBell: () => {
    const ev = get().smartBellEvent;
    if (!ev) return;
    set((s) => ({
      showSmartBell: false,
      bellHistory: [...s.bellHistory, { ...ev, dismissed: true }],
    }));
  },

  // ---- Dynamic Adapt ----
  adaptEvent:    MOCK_ADAPT_EVENT,
  showAdaptModal: false,

  triggerAdapt: () =>
    set({ adaptEvent: MOCK_ADAPT_EVENT, showAdaptModal: true }),

  acceptAdapt: async () => {
    const ev = get().adaptEvent;
    if (!ev) return;

    const itin = get().itinerary;
    if (itin && ev.proposalId) {
      try {
        const confirmedItinerary = await confirmAlternativeStopOnBackend(itin.id, ev.proposalId, false);
        if (confirmedItinerary) {
          get().setItinerary(confirmedItinerary);
          set({ showAdaptModal: false });
          return;
        }
      } catch (err: any) {
        console.warn('Dynamic Adapt confirmation failed, applying local fallback:', err.message);
      }
    }

    get().replaceStop(ev.affectedStopId, ev.alternative);
    set({ showAdaptModal: false });
  },

  dismissAdapt: () => {
    const ev = get().adaptEvent;
    const itin = get().itinerary;
    if (itin && ev?.proposalId) {
      confirmAlternativeStopOnBackend(itin.id, ev.proposalId, true).catch((err: any) => {
        console.warn('Dynamic Adapt keep-current confirmation failed:', err.message);
      });
    }
    set({ showAdaptModal: false });
  },

  // ---- Completed Trips (رحلاتي المكتملة) ----
  completedTrips: [],

  addCompletedTrip: (targetItin?: Itinerary | null) => {
    const itin = targetItin || get().itinerary;
    if (!itin) return;

    const existing = get().completedTrips.find((t) => t.id === itin.id);
    if (existing) return;

    const newTrip: CompletedTrip = {
      id: itin.id || `completed-${Date.now()}`,
      title: {
        ar: itin.city?.ar ? `رحلة ${itin.city.ar}` : 'رحلة العلا',
        en: itin.city?.en ? `${itin.city.en} Trip` : 'Al-Ula Trip',
      },
      city: itin.city || { ar: 'العلا', en: 'AlUla' },
      region: itin.region || { ar: 'المدينة المنورة', en: 'Al Madinah' },
      completedAt: {
        ar: '10 أغسطس 2026',
        en: 'August 10, 2026',
      },
      completedStopsCount: itin.stops ? itin.stops.length : 12,
      stops: itin.stops || [],
      itinerary: itin,
    };

    set((s) => ({ completedTrips: [newTrip, ...s.completedTrips] }));
  },

  isTripCompleted: (tripId: string) => {
    return get().completedTrips.some((t) => t.id === tripId);
  },

  // ---- Backend API Integration ----
  isLoadingApi: false,
  apiError: null,
  planningStepTheme: null,

  fetchItineraryFromApi: async () => {
    set({ isLoadingApi: true, apiError: null });
    const currentPreferences = get().preferences;
    try {
      const itin = await generateItineraryFromBackend(currentPreferences);
      get().setItinerary(itin);
      set({ isLoadingApi: false, apiError: null });
    } catch (err: any) {
      console.warn('Backend generation failed, fallback to mock itinerary:', err.message);
      get().setItinerary(createMockItinerary(currentPreferences));
      set({ isLoadingApi: false, apiError: err.message || 'Failed to generate from API' });
    }
  },

  fetchPlanningStepConfig: async (step: number) => {
    try {
      const data = await fetchPlanningStepConfigFromBackend(step);
      set({ planningStepTheme: data.theme });
      return data;
    } catch (err: any) {
      console.warn(`Step ${step} config fetch failed:`, err.message);
      return null;
    }
  },

  fetchSmartAlternativeStop: async (stopId?: string, reason = 'traffic') => {
    try {
      const itin = get().itinerary;
      if (!itin) throw new Error('No active itinerary');

      const targetStopId = stopId || get().stops[get().currentStopIndex]?.id;
      if (!targetStopId) throw new Error('No active stop');

      const adaptEvent = await fetchAlternativeStopFromBackend(itin.id, targetStopId, reason);
      set({ adaptEvent, showAdaptModal: true });
      return adaptEvent;

      /*
      const itin = get().itinerary;
      const tripId = itin?.id || 'legacy-trip-id';
      const targetStopId = stopId || get().stops[get().currentStopIndex]?.id || '3ec74507-1201-49db-8701-eb636347be61';

      const data = await fetchAlternativeStopFromBackend(tripId, targetStopId, reason);
      if (!data) return null;

      const alt = data.alternativeStop;
      const mappedAltStop: Stop = {
        id: alt.id,
        name: { ar: alt.title, en: alt.title },
        category: { ar: 'محطة بديلة ذكية', en: 'Smart Alternative' },
        description: { ar: alt.description, en: alt.description },
        arrivalTime: alt.timing || '09:35 AM',
        duration: { ar: `${alt.duration} دقيقة`, en: `${alt.duration} mins` },
        travelToNext: { ar: `+${data.additionalMinutes} دقائق`, en: `+${data.additionalMinutes} mins` },
        cost: { ar: 'مجاني', en: 'Free' },
        image: 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?q=80&w=800&auto=format&fit=crop',
        reason: { ar: data.message, en: data.message },
        address: { ar: alt.location, en: alt.location },
        isFree: true,
        isVerified: true,
      };

      const adaptEv: AdaptEvent = {
        id: `adapt-backend-${Date.now()}`,
        disruptionType: 'traffic',
        trigger: { ar: 'ازدحام مروري في الطريق', en: 'Traffic Congestion' },
        description: { ar: data.message, en: data.message },
        alternative: mappedAltStop,
        timeDelta: { ar: `+${data.additionalMinutes} دقائق`, en: `+${data.additionalMinutes} mins` },
        costDelta: { ar: 'لا يوجد تباين', en: 'No extra cost' },
        distanceDelta: { ar: 'تأثير بسيط', en: data.scheduleImpact },
        goalAlignment: { ar: data.samePurpose ? 'تطابق كامل بنفس الهدف 🎯' : 'تطابق عالي', en: 'High match' },
        affectedStopId: targetStopId,
      };

      set({ adaptEvent: adaptEv, showAdaptModal: true });
      return data;
      */
    } catch (err: any) {
      console.warn('Alternative stop API call failed, fallback to mock adapt:', err.message);
      get().triggerAdapt();
      return null;
    }
  },
}));
