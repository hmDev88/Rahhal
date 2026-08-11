import type { Place, PrismaClient } from '@prisma/client';
import type { NormalizedPreferences } from '../../types/travel';
import { ApiError } from '../../utils/errors';
import { distanceKm } from '../../utils/distance';
import { formatCostLabel, formatDurationLabel, minutesBetween } from '../../utils/time';
import { scorePlace } from '../places/placeMatching';
import { findTripStop, recalculateTripTotals } from '../itinerary/tripPersistence.service';
import { getTripItinerary } from '../itinerary/itinerary.service';

const SUPPORTED_REASONS = new Set([
  'destination_closed',
  'traffic',
  'overcrowding',
  'weather',
  'delay',
  'fatigue',
  'budget_change',
]);

export async function proposeTripReplan(tripId: string, input: unknown, client: PrismaClient) {
  const body = input as Record<string, unknown>;
  const affectedStopId = typeof body.affectedStopId === 'string' ? body.affectedStopId : null;
  const reason = typeof body.reason === 'string' ? body.reason : 'traffic';

  if (!affectedStopId) {
    throw new ApiError(400, 'affectedStopId is required.', 'invalid_stop_id');
  }
  if (!SUPPORTED_REASONS.has(reason)) {
    throw new ApiError(400, 'Unsupported replan reason.', 'invalid_replan_reason');
  }

  const trip = await client.trip.findUnique({
    where: { id: tripId },
    include: {
      preferences: true,
      stops: { include: { place: true }, orderBy: { order: 'asc' } },
    },
  });

  if (!trip) throw new ApiError(404, 'Trip not found.', 'invalid_trip_id');

  const affected = await findTripStop(client, tripId, affectedStopId);
  const preferences = decodePreferences(trip);
  const usedPlaceIds = new Set(trip.stops.map((stop) => stop.placeId));
  const replacement = await findReplacement(client, affected.place, preferences, usedPlaceIds);
  if (!replacement) {
    throw new ApiError(404, 'No Dynamic Adapt replacement found.', 'no_adapt_replacement');
  }

  const replacementDurationMinutes = Math.min(affected.durationMinutes, Math.max(25, replacement.visitDurationMinutes));
  const distanceDifferenceKm = Number(distanceKm(affected.place, replacement).toFixed(1));
  const impact = {
    extraMinutes: Math.max(-20, replacementDurationMinutes - affected.durationMinutes + Math.min(12, Math.round(distanceDifferenceKm * 2))),
    costDifference: replacement.estimatedCost - affected.estimatedCost,
    distanceDifferenceKm,
    goalPreserved: true,
    replacementDurationMinutes,
  };

  const adaptation = await client.tripAdaptation.create({
    data: {
      tripId,
      affectedStopId: affected.id,
      replacementPlaceId: replacement.id,
      reason,
      impact: JSON.stringify(impact),
      status: 'proposed',
    },
  });

  const response = {
    adaptationId: adaptation.id,
    originalStop: mapOriginalStop(affected),
    replacement: mapReplacement(replacement, affected.arrivalTime, replacementDurationMinutes),
    alternativeStop: mapLegacyAlternative(replacement, affected.arrivalTime, replacementDurationMinutes),
    impact,
    samePurpose: true,
    additionalMinutes: impact.extraMinutes,
    scheduleImpact: Math.abs(impact.extraMinutes) <= 10 ? 'minimal' : Math.abs(impact.extraMinutes) <= 25 ? 'moderate' : 'high',
    reasonAr: 'وجدنا بديلا يحافظ على هدف الرحلة ولا يغير المسار إلا بعد موافقتك.',
    reasonEn: 'We found an alternative that preserves the trip goal and will not change the route until you confirm.',
    message: 'We found an alternative that preserves the trip goal and waits for confirmation.',
  };

  return response;
}

export async function confirmTripReplan(tripId: string, input: unknown, client: PrismaClient) {
  const body = input as Record<string, unknown>;
  const keepCurrent = body.keepCurrent === true || body.confirmed === false;
  const adaptationId = typeof body.adaptationId === 'string' ? body.adaptationId : undefined;

  const adaptation = adaptationId
    ? await client.tripAdaptation.findFirst({ where: { id: adaptationId, tripId, status: 'proposed' }, include: { replacementPlace: true } })
    : await client.tripAdaptation.findFirst({
      where: { tripId, status: 'proposed' },
      include: { replacementPlace: true },
      orderBy: { createdAt: 'desc' },
    });

  if (!adaptation) {
    throw new ApiError(404, 'No pending Dynamic Adapt proposal found.', 'no_pending_adaptation');
  }

  if (keepCurrent) {
    await client.tripAdaptation.update({
      where: { id: adaptation.id },
      data: { status: 'rejected' },
    });
    return {
      keptCurrent: true,
      trip: await getTripItinerary(tripId, client),
    };
  }

  const impact = safeImpact(adaptation.impact);
  await client.$transaction(async (tx) => {
    await tx.tripStop.update({
      where: { id: adaptation.affectedStopId },
      data: {
        placeId: adaptation.replacementPlaceId,
        durationMinutes: impact.replacementDurationMinutes ?? adaptation.replacementPlace.visitDurationMinutes,
        estimatedCost: adaptation.replacementPlace.estimatedCost,
        reasonAr: 'تم استبدال هذه المحطة بعد موافقتك مع الحفاظ على هدف الرحلة.',
        reasonEn: 'This stop was replaced after your confirmation while preserving the trip goal.',
      },
    });
    await tx.tripAdaptation.update({
      where: { id: adaptation.id },
      data: { status: 'confirmed', confirmedAt: new Date() },
    });
    await recalculateTripTotals(tx as PrismaClient, tripId);
  });

  return {
    confirmed: true,
    trip: await getTripItinerary(tripId, client),
  };
}

async function findReplacement(
  client: PrismaClient,
  affectedPlace: Place,
  preferences: NormalizedPreferences,
  usedPlaceIds: Set<string>,
): Promise<Place | null> {
  const baseWhere = {
    availability: 'available',
    NOT: { id: { in: Array.from(usedPlaceIds) } },
  };

  const sameRegion = await client.place.findMany({
    where: { ...baseWhere, region: affectedPlace.region },
  });
  const pool = sameRegion.length ? sameRegion : await client.place.findMany({ where: baseWhere });

  return pool
    .map((place) => {
      const sameCategoryBonus = place.category === affectedPlace.category ? 5 : 0;
      return { place, rank: scorePlace(place, preferences).score + sameCategoryBonus };
    })
    .filter((candidate) => candidate.rank >= 3)
    .sort((a, b) => b.rank - a.rank || a.place.estimatedCost - b.place.estimatedCost)[0]?.place ?? null;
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

function mapOriginalStop(stop: Awaited<ReturnType<typeof findTripStop>>) {
  return {
    id: stop.placeId,
    tripStopId: stop.id,
    nameAr: stop.place.nameAr,
    nameEn: stop.place.nameEn,
    order: stop.order,
    arrivalTime: stop.arrivalTime,
    durationMinutes: stop.durationMinutes,
    estimatedCost: stop.estimatedCost,
    category: stop.place.category,
  };
}

function mapReplacement(place: Place, arrivalTime: string, durationMinutes: number) {
  return {
    id: place.id,
    nameAr: place.nameAr,
    nameEn: place.nameEn,
    category: place.category,
    city: place.city,
    region: place.region,
    latitude: place.latitude,
    longitude: place.longitude,
    arrivalTime,
    durationMinutes,
    duration: formatDurationLabel(durationMinutes),
    estimatedCost: place.estimatedCost,
    cost: formatCostLabel(place.estimatedCost),
    image: place.image,
    openingHours: place.openingHours,
    sourceType: place.sourceType,
  };
}

function mapLegacyAlternative(place: Place, timing: string, durationMinutes: number) {
  return {
    id: place.id,
    title: place.nameEn,
    description: place.nameEn,
    location: `${place.city}, ${place.region}`,
    timing,
    duration: durationMinutes,
    purpose: [place.category],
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

function safeImpact(value: string): { replacementDurationMinutes?: number } {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}
