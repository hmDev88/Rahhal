import type { Place, PrismaClient } from '@prisma/client';
import type { NormalizedPreferences } from '../../types/travel';
import { ApiError } from '../../utils/errors';
import { distanceKm, estimateDriveMinutes } from '../../utils/distance';
import { formatCostLabel, formatDurationLabel, minutesBetween } from '../../utils/time';
import { scorePlace } from '../places/placeMatching';

export async function getSmartBellRecommendation(tripId: string, input: unknown, client: PrismaClient) {
  const body = input as Record<string, unknown>;
  const remainingTimeMinutes = Number(body.remainingTimeMinutes);
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const currentStopId = typeof body.currentStopId === 'string' ? body.currentStopId : undefined;

  if (!Number.isFinite(remainingTimeMinutes) || remainingTimeMinutes <= 0) {
    throw new ApiError(400, 'remainingTimeMinutes is required.', 'invalid_context');
  }

  const trip = await client.trip.findUnique({
    where: { id: tripId },
    include: {
      preferences: true,
      stops: { include: { place: true }, orderBy: { order: 'asc' } },
    },
  });

  if (!trip) {
    throw new ApiError(404, 'Trip not found.', 'invalid_trip_id');
  }

  const currentStop = currentStopId
    ? trip.stops.find((stop) => stop.id === currentStopId || stop.placeId === currentStopId)
    : trip.stops[0];

  const origin = Number.isFinite(latitude) && Number.isFinite(longitude)
    ? { latitude, longitude }
    : currentStop?.place
      ? { latitude: currentStop.place.latitude, longitude: currentStop.place.longitude }
      : null;

  if (!origin) {
    throw new ApiError(400, 'A valid location or currentStopId is required.', 'invalid_context');
  }

  const usedPlaceIds = new Set(trip.stops.map((stop) => stop.placeId));
  const preferences = decodePreferences(trip);
  const candidates = await client.place.findMany({
    where: {
      availability: 'available',
      region: currentStop?.place.region,
      NOT: { id: { in: Array.from(usedPlaceIds) } },
    },
  });

  const ranked = candidates
    .map((place) => {
      const distance = distanceKm(origin, place);
      const distanceMinutes = estimateDriveMinutes(distance);
      const requiredTimeMinutes = Math.min(place.visitDurationMinutes, Math.max(25, remainingTimeMinutes - distanceMinutes - 8));
      const { score } = scorePlace(place, preferences);
      return { place, distance, distanceMinutes, requiredTimeMinutes, score };
    })
    .filter((candidate) => (
      candidate.score >= 4 &&
      candidate.distanceMinutes <= 18 &&
      candidate.requiredTimeMinutes + candidate.distanceMinutes <= remainingTimeMinutes
    ))
    .sort((a, b) => b.score - a.score || a.distanceMinutes - b.distanceMinutes);

  const best = ranked[0];
  if (!best) {
    await client.contextSuggestion.create({
      data: {
        tripId,
        suggest: false,
        remainingTimeMinutes,
      },
    });
    return { suggest: false };
  }

  const affectsNextStop = best.requiredTimeMinutes + best.distanceMinutes > remainingTimeMinutes - 10;
  await client.contextSuggestion.create({
    data: {
      tripId,
      placeId: best.place.id,
      suggest: true,
      distanceMinutes: best.distanceMinutes,
      requiredTimeMinutes: best.requiredTimeMinutes,
      remainingTimeMinutes,
      affectsNextStop,
      goalMatch: true,
      reasonAr: 'اقتراح قريب وعالي القيمة يتوافق مع هدف رحلتك دون إرباك المسار.',
      reasonEn: 'A nearby high-value suggestion that fits your trip goal without disrupting the route.',
    },
  });

  return {
    suggest: true,
    place: mapPlace(best.place),
    distanceMinutes: best.distanceMinutes,
    requiredTimeMinutes: best.requiredTimeMinutes,
    remainingTimeMinutes,
    affectsNextStop,
    goalMatch: true,
    reasonAr: 'اقتراح قريب وعالي القيمة يتوافق مع هدف رحلتك دون إرباك المسار.',
    reasonEn: 'A nearby high-value suggestion that fits your trip goal without disrupting the route.',
  };
}

function decodePreferences(trip: {
  goal: string;
  pace: string;
  budget: string;
  companions: string;
  startTime: string;
  endTime: string;
  preferences: { interests: string; constraints: string } | null;
}): NormalizedPreferences {
  const interests = safeJsonArray(trip.preferences?.interests);
  const constraints = safeJsonArray(trip.preferences?.constraints);
  const maxBudget = trip.budget === 'budget' ? 120 : trip.budget === 'premium' ? 800 : 300;
  return {
    goal: trip.goal as NormalizedPreferences['goal'],
    interests,
    availableTime: { start: trip.startTime, end: trip.endTime },
    availableMinutes: minutesBetween(trip.startTime, trip.endTime),
    budgetTier: trip.budget as NormalizedPreferences['budgetTier'],
    maxBudget,
    companions: trip.companions as NormalizedPreferences['companions'],
    pace: trip.pace as NormalizedPreferences['pace'],
    constraints,
  };
}

function safeJsonArray(value?: string): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function mapPlace(place: Place) {
  return {
    id: place.id,
    nameAr: place.nameAr,
    nameEn: place.nameEn,
    category: place.category,
    city: place.city,
    region: place.region,
    latitude: place.latitude,
    longitude: place.longitude,
    image: place.image,
    estimatedCost: place.estimatedCost,
    cost: formatCostLabel(place.estimatedCost),
    visitDurationMinutes: place.visitDurationMinutes,
    duration: formatDurationLabel(place.visitDurationMinutes),
    openingHours: place.openingHours,
    accessibility: place.accessibility,
    availability: place.availability,
    sourceType: place.sourceType,
  };
}
