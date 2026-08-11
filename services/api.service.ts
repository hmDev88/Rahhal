// ============================================================
// RAHHAL | رحّال - Backend REST API Service
// ============================================================

import type { AdaptEvent, Itinerary, SmartBellEvent, Stop, TravelGoal, TravelPace, UserPreferences } from '../types';

const DEFAULT_API_URL = 'http://localhost:4000/api/v1';

const getBaseUrl = (): string => {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  return configured || DEFAULT_API_URL;
};

export const API_BASE_URL = getBaseUrl();

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface BackendItineraryStop {
  id: string;
  tripStopId?: string;
  nameAr?: string;
  nameEn?: string;
  title?: string;
  category?: string;
  categoryLabel?: { ar: string; en: string };
  description?: string;
  location?: string;
  city?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  arrivalTime?: string;
  timing?: string;
  durationMinutes?: number;
  duration?: number;
  travelTimeMinutes?: number;
  estimatedCost?: number;
  cost?: { ar: string; en: string };
  reasonAr?: string;
  reasonEn?: string;
  reason?: { ar: string; en: string };
  image?: string;
  openingHours?: string;
  openHours?: { ar: string; en: string };
  sourceType?: 'sample' | 'estimated' | 'verified' | 'live';
  status?: string;
  isVerified?: boolean;
}

interface BackendItinerary {
  id?: string;
  tripId?: string;
  goal: TravelGoal;
  pace: TravelPace;
  city?: { ar: string; en: string };
  region?: { ar: string; en: string };
  estimatedCost?: number;
  totalDurationMinutes?: number;
  totalDuration?: { ar: string; en: string };
  totalCost?: { ar: string; en: string };
  stops: BackendItineraryStop[];
  generatedAt?: string;
  generationSource?: 'gemini' | 'fallback';
}

const DEFAULT_UNSPLASH_IMAGES = [
  'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=800&auto=format&fit=crop',
];

export async function generateItineraryFromBackend(preferences: UserPreferences): Promise<Itinerary> {
  const data = await requestJson<BackendItinerary>('/itineraries/generate', {
    method: 'POST',
    body: JSON.stringify(buildGenerationRequest(preferences)),
  });
  return mapBackendItineraryToItinerary(data);
}

export async function fetchItineraryFromBackend(tripId: string): Promise<Itinerary> {
  const data = await requestJson<BackendItinerary>(`/trips/${encodeURIComponent(tripId)}`);
  return mapBackendItineraryToItinerary(data);
}

export async function fetchPlanningStepConfigFromBackend(step: number): Promise<{
  step: number;
  totalSteps: number;
  theme: {
    backgroundColor: string;
    textureOpacity: number;
    footerBackgroundColor: string;
  };
}> {
  return requestJson(`/planning/config/step/${step}`);
}

export async function fetchSmartBellFromBackend(
  tripId: string,
  context: {
    latitude?: number;
    longitude?: number;
    remainingTimeMinutes: number;
    currentStopId?: string;
  },
): Promise<SmartBellEvent | null> {
  const data = await requestJson<any>(`/trips/${encodeURIComponent(tripId)}/context`, {
    method: 'POST',
    body: JSON.stringify(context),
  });

  if (!data?.suggest) return null;
  return mapSmartBellResponse(data);
}

export async function fetchAlternativeStopFromBackend(
  tripId: string,
  stopId: string,
  reason = 'traffic',
): Promise<AdaptEvent> {
  const data = await requestJson<any>(`/trips/${encodeURIComponent(tripId)}/replan`, {
    method: 'POST',
    body: JSON.stringify({
      affectedStopId: stopId,
      reason,
    }),
  });

  return mapAdaptResponse(data, reason);
}

export async function confirmAlternativeStopOnBackend(
  tripId: string,
  adaptationId: string,
  keepCurrent = false,
): Promise<Itinerary | null> {
  const data = await requestJson<any>(`/trips/${encodeURIComponent(tripId)}/replan/confirm`, {
    method: 'POST',
    body: JSON.stringify({ adaptationId, keepCurrent, confirmed: !keepCurrent }),
  });

  if (data?.trip) {
    return mapBackendItineraryToItinerary(data.trip);
  }

  return null;
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  const json = await response.json().catch(() => null) as ApiEnvelope<T> | null;

  if (!response.ok || !json?.success) {
    throw new Error(json?.message || `API error: ${response.status} ${response.statusText}`);
  }

  return json.data;
}

function buildGenerationRequest(preferences: UserPreferences) {
  const start = '16:00';
  return {
    city: preferences.city,
    goal: preferences.goal,
    interests: preferences.interests,
    hours: preferences.hours,
    availableTime: {
      start,
      end: addHours(start, preferences.hours),
    },
    budget: preferences.budget,
    companions: preferences.groupType,
    groupType: preferences.groupType,
    pace: preferences.pace,
    constraints: preferences.constraints,
  };
}

export function mapBackendItineraryToItinerary(data: BackendItinerary): Itinerary {
  const stops = data.stops.map((stop, index) => mapBackendStop(stop, index));
  const estimatedCost = data.estimatedCost ?? stops.reduce((sum, stop) => sum + parseCost(stop.cost.en), 0);
  const totalDurationMinutes = data.totalDurationMinutes ?? stops.reduce((sum, stop) => sum + parseDurationMinutes(stop.duration.en), 0);

  return {
    id: data.tripId || data.id || `backend-${Date.now()}`,
    city: data.city || { ar: 'السعودية', en: 'Saudi Arabia' },
    region: data.region || { ar: 'السعودية', en: 'Saudi Arabia' },
    goal: data.goal,
    totalDuration: data.totalDuration || formatDuration(totalDurationMinutes),
    totalCost: data.totalCost || formatCost(estimatedCost),
    stops,
    generatedAt: data.generatedAt || new Date().toISOString(),
    estimatedCost,
    totalDurationMinutes,
    generationSource: data.generationSource,
  };
}

function mapBackendStop(stop: BackendItineraryStop, index: number): Stop {
  const durationMinutes = stop.durationMinutes ?? stop.duration ?? 60;
  const travelMinutes = stop.travelTimeMinutes ?? 0;
  const estimatedCost = stop.estimatedCost ?? 0;
  const nameEn = stop.nameEn || stop.title || `Stop ${index + 1}`;
  const nameAr = stop.nameAr || stop.title || nameEn;
  const location = stop.location || [stop.city, stop.region].filter(Boolean).join(', ');
  const reasonEn = stop.reasonEn || stop.reason?.en || 'Selected because it fits your travel preferences.';
  const reasonAr = stop.reasonAr || stop.reason?.ar || 'تم اختيارها لأنها تناسب تفضيلات رحلتك.';

  return {
    id: stop.id,
    tripStopId: stop.tripStopId,
    name: { ar: nameAr, en: nameEn },
    category: stop.categoryLabel || categoryLabel(stop.category),
    description: { ar: nameAr, en: stop.description || nameEn },
    arrivalTime: normaliseTimingToEnglish(stop.arrivalTime || stop.timing || `${7 + Math.floor(index * 1.5)}:00 AM`),
    duration: formatDuration(durationMinutes),
    travelToNext: travelMinutes > 0 ? formatTravelDuration(travelMinutes) : undefined,
    cost: stop.cost || formatCost(estimatedCost),
    image: stop.image || DEFAULT_UNSPLASH_IMAGES[index % DEFAULT_UNSPLASH_IMAGES.length],
    reason: { ar: reasonAr, en: reasonEn },
    address: { ar: location || nameAr, en: location || nameEn },
    openHours: stop.openHours || (stop.openingHours ? { ar: stop.openingHours, en: stop.openingHours } : undefined),
    latitude: stop.latitude,
    longitude: stop.longitude,
    sourceType: stop.sourceType,
    isFree: estimatedCost === 0,
    isVerified: stop.isVerified || stop.sourceType === 'verified' || stop.sourceType === 'live',
  };
}

function mapSmartBellResponse(data: any): SmartBellEvent {
  const place = data.place;
  const spot: Stop = {
    id: place.id,
    name: { ar: place.nameAr || place.nameEn, en: place.nameEn || place.nameAr },
    category: categoryLabel(place.category),
    description: { ar: place.nameAr || place.nameEn, en: place.nameEn || place.nameAr },
    arrivalTime: 'Now',
    duration: formatDuration(data.requiredTimeMinutes || place.visitDurationMinutes || 30),
    cost: place.cost || formatCost(place.estimatedCost || 0),
    image: place.image || DEFAULT_UNSPLASH_IMAGES[0],
    reason: {
      ar: data.reasonAr || 'اقتراح قريب يناسب هدف رحلتك.',
      en: data.reasonEn || 'Nearby suggestion aligned with your trip goal.',
    },
    address: { ar: `${place.city || ''}`, en: `${place.city || ''}` },
    latitude: place.latitude,
    longitude: place.longitude,
    sourceType: place.sourceType,
    isFree: (place.estimatedCost || 0) === 0,
    isVerified: place.sourceType === 'verified' || place.sourceType === 'live',
  };

  return {
    id: `bell-${Date.now()}`,
    title: { ar: 'فرصة قريبة مناسبة لك', en: 'Nearby opportunity for you' },
    description: {
      ar: data.reasonAr || 'وجدنا تجربة قريبة تناسب سياق رحلتك الحالية.',
      en: data.reasonEn || 'We found a nearby experience that fits your current trip context.',
    },
    timeAvailable: {
      ar: `${toArabicDigits(String(data.remainingTimeMinutes))} دقيقة متبقية`,
      en: `${data.remainingTimeMinutes} minutes available`,
    },
    distance: {
      ar: `${toArabicDigits(String(data.distanceMinutes))} دقائق`,
      en: `${data.distanceMinutes} min away`,
    },
    spot,
    goalAlignment: {
      ar: data.goalMatch ? 'يتوافق مع هدف الرحلة ولا يربك المسار' : 'اقتراح سياقي قريب',
      en: data.goalMatch ? 'Matches your trip goal without disrupting the route' : 'Nearby contextual suggestion',
    },
    dismissed: false,
    accepted: false,
    timestamp: Date.now(),
  };
}

function mapAdaptResponse(data: any, reason: string): AdaptEvent {
  const replacement = data.replacement || data.alternativeStop;
  const original = data.originalStop;
  const durationMinutes = replacement.durationMinutes || replacement.duration || 45;
  const cost = replacement.cost || formatCost(replacement.estimatedCost || 0);
  const replacementStop: Stop = {
    id: replacement.id,
    name: {
      ar: replacement.nameAr || replacement.title || replacement.nameEn,
      en: replacement.nameEn || replacement.title || replacement.nameAr,
    },
    category: categoryLabel(replacement.category || replacement.purpose?.[0] || 'local_experience'),
    description: {
      ar: replacement.nameAr || replacement.description || replacement.title,
      en: replacement.nameEn || replacement.description || replacement.title,
    },
    arrivalTime: normaliseTimingToEnglish(replacement.arrivalTime || replacement.timing || original?.arrivalTime || '04:00 PM'),
    duration: formatDuration(durationMinutes),
    travelToNext: data.additionalMinutes ? formatTravelDuration(Math.max(0, data.additionalMinutes)) : undefined,
    cost,
    image: replacement.image || DEFAULT_UNSPLASH_IMAGES[1],
    reason: {
      ar: data.reasonAr || 'بديل يحافظ على هدف الرحلة.',
      en: data.reasonEn || 'Alternative that preserves the trip goal.',
    },
    address: {
      ar: replacement.city || replacement.location || '',
      en: replacement.city || replacement.location || '',
    },
    latitude: replacement.latitude,
    longitude: replacement.longitude,
    sourceType: replacement.sourceType,
    isFree: parseCost(cost.en) === 0,
    isVerified: replacement.sourceType === 'verified' || replacement.sourceType === 'live',
  };
  const extraMinutes = data.impact?.extraMinutes ?? data.additionalMinutes ?? 0;
  const costDifference = data.impact?.costDifference ?? 0;

  return {
    id: `adapt-${Date.now()}`,
    proposalId: data.adaptationId,
    replacementPlaceId: replacement.id,
    disruptionType: reason as AdaptEvent['disruptionType'],
    trigger: { ar: 'تنبيه يؤثر على المسار', en: 'Route disruption detected' },
    description: {
      ar: data.reasonAr || 'تم اقتراح بديل مناسب، ولن يتم تغيير المسار إلا بعد موافقتك.',
      en: data.reasonEn || 'A suitable replacement is proposed and will only apply after your confirmation.',
    },
    alternative: replacementStop,
    timeDelta: {
      ar: `${extraMinutes >= 0 ? '+' : ''}${toArabicDigits(String(extraMinutes))} دقيقة`,
      en: `${extraMinutes >= 0 ? '+' : ''}${extraMinutes} min`,
    },
    costDelta: {
      ar: `${costDifference >= 0 ? '+' : ''}${toArabicDigits(String(costDifference))} ر.س`,
      en: `${costDifference >= 0 ? '+' : ''}SAR ${costDifference}`,
    },
    distanceDelta: {
      ar: `${toArabicDigits(String(data.impact?.distanceDifferenceKm ?? 0))} كم`,
      en: `${data.impact?.distanceDifferenceKm ?? 0} km`,
    },
    goalAlignment: {
      ar: data.impact?.goalPreserved ? 'يحافظ على هدف رحلتك' : 'بديل قريب ومناسب',
      en: data.impact?.goalPreserved ? 'Preserves your trip goal' : 'Nearby suitable alternative',
    },
    affectedStopId: original?.id || original?.tripStopId || '',
  };
}

function normaliseTimingToEnglish(timing: string): string {
  if (!timing) return '08:00 AM';
  if (/\d{1,2}:\d{2}\s*(AM|PM)/i.test(timing)) return timing;

  const h24Match = timing.match(/(\d{1,2}):(\d{2})/);
  if (h24Match) {
    const hour = parseInt(h24Match[1], 10);
    const mm = h24Match[2];
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${mm} ${period}`;
  }

  return timing;
}

function addHours(start: string, hours: number): string {
  const [rawHour, rawMinute] = start.split(':');
  const minutes = (Number(rawHour) * 60) + Number(rawMinute) + Math.round(hours * 60);
  const hour = Math.floor((minutes % 1440) / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function formatDuration(minutes: number): { ar: string; en: string } {
  const rounded = Math.max(0, Math.round(minutes));
  if (rounded < 60) return { ar: `${toArabicDigits(String(rounded))} دقيقة`, en: `${rounded} min` };
  const hours = rounded / 60;
  const label = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return { ar: `${toArabicDigits(label)} ساعة`, en: `${label} ${hours === 1 ? 'hr' : 'hrs'}` };
}

function formatTravelDuration(minutes: number): { ar: string; en: string } {
  const rounded = Math.max(0, Math.round(minutes));
  return { ar: `${toArabicDigits(String(rounded))} دقيقة تنقل`, en: `${rounded} min travel` };
}

function formatCost(sar: number): { ar: string; en: string } {
  const rounded = Math.max(0, Math.round(sar));
  if (rounded === 0) return { ar: 'مجاني', en: 'Free' };
  return { ar: `${toArabicDigits(String(rounded))} ر.س`, en: `SAR ${rounded}` };
}

function categoryLabel(category?: string): { ar: string; en: string } {
  const labels: Record<string, { ar: string; en: string }> = {
    heritage: { ar: 'تراث', en: 'Heritage' },
    culture: { ar: 'ثقافة', en: 'Culture' },
    food: { ar: 'مطاعم وتجربة طعام', en: 'Food' },
    local_experience: { ar: 'تجربة محلية', en: 'Local Experience' },
    nature: { ar: 'طبيعة', en: 'Nature' },
    relaxation: { ar: 'استرخاء', en: 'Relaxation' },
    adventure: { ar: 'مغامرة', en: 'Adventure' },
    entertainment: { ar: 'ترفيه', en: 'Entertainment' },
  };
  return labels[category || ''] || { ar: category || 'محطة', en: category || 'Stop' };
}

function toArabicDigits(value: string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return value.replace(/\d/g, (digit) => digits[Number(digit)]);
}

function parseCost(value: string): number {
  const match = value.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

function parseDurationMinutes(value: string): number {
  const match = value.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const amount = Number(match[1]);
  return /hr|hour/i.test(value) ? Math.round(amount * 60) : Math.round(amount);
}
