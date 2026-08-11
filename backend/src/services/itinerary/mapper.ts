import type { Trip, TripStop, Place } from '@prisma/client';
import type { GenerationSource } from '../../types/travel';
import { formatClock12, formatCostLabel, formatDurationLabel, parseClockToMinutes } from '../../utils/time';

export type TripWithStops = Trip & {
  stops: Array<TripStop & { place: Place }>;
};

const CITY_LABELS: Record<string, { ar: string; en: string }> = {
  Diriyah: { ar: 'الدرعية', en: 'Diriyah' },
  Riyadh: { ar: 'الرياض', en: 'Riyadh' },
  AlUla: { ar: 'العلا', en: 'AlUla' },
  'Historic Jeddah': { ar: 'جدة التاريخية', en: 'Historic Jeddah' },
  Jeddah: { ar: 'جدة', en: 'Jeddah' },
  Abha: { ar: 'أبها', en: 'Abha' },
  'Red Sea Coast': { ar: 'ساحل البحر الأحمر', en: 'Red Sea Coast' },
};

const REGION_LABELS: Record<string, { ar: string; en: string }> = {
  Riyadh: { ar: 'منطقة الرياض', en: 'Riyadh Region' },
  'Al Madinah': { ar: 'منطقة المدينة المنورة', en: 'Al Madinah Region' },
  Makkah: { ar: 'منطقة مكة المكرمة', en: 'Makkah Region' },
  Aseer: { ar: 'منطقة عسير', en: 'Aseer Region' },
  'Western Coast': { ar: 'الساحل الغربي', en: 'Western Coast' },
};

const CATEGORY_LABELS: Record<string, { ar: string; en: string }> = {
  heritage: { ar: 'تراث', en: 'Heritage' },
  culture: { ar: 'ثقافة', en: 'Culture' },
  food: { ar: 'مطاعم وتجربة طعام', en: 'Food' },
  local_experience: { ar: 'تجربة محلية', en: 'Local Experience' },
  nature: { ar: 'طبيعة', en: 'Nature' },
  relaxation: { ar: 'استرخاء', en: 'Relaxation' },
  adventure: { ar: 'مغامرة', en: 'Adventure' },
  entertainment: { ar: 'ترفيه', en: 'Entertainment' },
};

export function mapTripToFrontendCompatible(
  trip: TripWithStops,
  metadata?: { source?: GenerationSource; warnings?: string[] },
) {
  const sortedStops = [...trip.stops].sort((a, b) => a.order - b.order);
  const firstPlace = sortedStops[0]?.place;
  const city = firstPlace ? labelFor(CITY_LABELS, firstPlace.city) : { ar: 'السعودية', en: 'Saudi Arabia' };
  const region = firstPlace ? labelFor(REGION_LABELS, firstPlace.region) : { ar: 'السعودية', en: 'Saudi Arabia' };

  return {
    id: trip.id,
    tripId: trip.id,
    goal: trip.goal,
    pace: trip.pace,
    budget: trip.budget,
    companions: trip.companions,
    startTime: trip.startTime,
    endTime: trip.endTime,
    city,
    region,
    estimatedCost: trip.estimatedCost,
    totalDurationMinutes: trip.totalDurationMinutes,
    totalDuration: formatDurationLabel(trip.totalDurationMinutes),
    totalCost: formatCostLabel(trip.estimatedCost),
    totalStops: sortedStops.length,
    stops: sortedStops.map((stop) => mapStop(stop)),
    generatedAt: trip.createdAt.toISOString(),
    generationSource: metadata?.source,
    warnings: metadata?.warnings ?? [],
  };
}

export function mapStop(stop: TripStop & { place: Place }) {
  const place = stop.place;
  const category = CATEGORY_LABELS[place.category] ?? { ar: place.category, en: place.category };
  const cost = formatCostLabel(stop.estimatedCost);
  const duration = formatDurationLabel(stop.durationMinutes);
  const travelToNext = stop.travelTimeMinutes > 0 ? formatDurationLabel(stop.travelTimeMinutes) : undefined;

  return {
    id: place.id,
    tripStopId: stop.id,
    order: stop.order,
    orderIndex: stop.order,
    nameAr: place.nameAr,
    nameEn: place.nameEn,
    title: place.nameEn,
    category: place.category,
    categoryLabel: category,
    description: place.nameEn,
    location: `${place.city}, ${place.region}`,
    city: place.city,
    region: place.region,
    latitude: place.latitude,
    longitude: place.longitude,
    arrivalTime: formatClock12(parseClockToMinutes(stop.arrivalTime)),
    arrivalTime24: stop.arrivalTime,
    timing: formatClock12(parseClockToMinutes(stop.arrivalTime)),
    durationMinutes: stop.durationMinutes,
    duration: stop.durationMinutes,
    durationLabel: duration,
    travelTimeMinutes: stop.travelTimeMinutes,
    travelToNext,
    estimatedCost: stop.estimatedCost,
    cost,
    reasonAr: stop.reasonAr,
    reasonEn: stop.reasonEn,
    reason: { ar: stop.reasonAr, en: stop.reasonEn },
    image: place.image,
    openingHours: place.openingHours,
    openHours: { ar: place.openingHours, en: place.openingHours },
    accessibility: place.accessibility,
    availability: place.availability,
    sourceType: place.sourceType,
    status: stop.status,
    isFree: stop.estimatedCost === 0,
    isVerified: place.sourceType === 'verified' || place.sourceType === 'live',
  };
}

function labelFor(labels: Record<string, { ar: string; en: string }>, value: string) {
  return labels[value] ?? { ar: value, en: value };
}
