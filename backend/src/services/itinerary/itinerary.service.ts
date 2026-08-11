import type { PrismaClient } from '@prisma/client';
import type { CandidatePlace, GenerationSource, NormalizedPreferences, StructuredItineraryPlan } from '../../types/travel';
import { normalizePreferenceRequest } from '../../schemas/preferences.schema';
import { validateStructuredItinerary } from '../../schemas/gemini.schema';
import { ApiError } from '../../utils/errors';
import { selectCandidatePlaces } from '../places/placeMatching';
import { hasGeminiConfig, planWithGeminiStructuredOutput } from '../gemini/structuredPlanner';
import { createFallbackStructuredPlan } from './fallbackPlanner';
import { mapTripToFrontendCompatible, type TripWithStops } from './mapper';

export type GeminiPlanner = (
  preferences: NormalizedPreferences,
  candidatePlaces: CandidatePlace[],
) => Promise<StructuredItineraryPlan>;

export async function generateAndPersistItinerary(
  input: unknown,
  client: PrismaClient,
  options: { planner?: GeminiPlanner } = {},
) {
  const preferences = normalizePreferenceRequest(input);
  const candidatePlaces = await selectCandidatePlaces(client, preferences);



  const warnings: string[] = [];
  let structuredPlan: StructuredItineraryPlan | null = null;
  let source: GenerationSource = 'fallback';

  if (options.planner || hasGeminiConfig()) {
    try {
      const rawGeminiPlan = await (options.planner ?? planWithGeminiStructuredOutput)(preferences, candidatePlaces);
      structuredPlan = validateStructuredItinerary(rawGeminiPlan, candidatePlaces, preferences);
      source = 'gemini';
    } catch (error: any) {
      warnings.push(error?.message ?? 'Gemini generation failed; used deterministic fallback.');
      structuredPlan = null;
      source = 'fallback';
    }
  }

  if (!structuredPlan) {
    const fallbackPlan = createFallbackStructuredPlan(preferences, candidatePlaces);
    structuredPlan = validateStructuredItinerary(fallbackPlan, candidatePlaces, preferences);
  }

  const savedTrip = await persistPlan(client, preferences, structuredPlan);
  return mapTripToFrontendCompatible(savedTrip, { source, warnings });
}

export async function getTripItinerary(tripId: string, client: PrismaClient) {
  const trip = await loadTripWithStops(client, tripId);
  if (!trip) {
    throw new ApiError(404, 'Trip not found.', 'invalid_trip_id');
  }
  return mapTripToFrontendCompatible(trip);
}

export async function loadTripWithStops(client: PrismaClient, tripId: string): Promise<TripWithStops | null> {
  return client.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        include: { place: true },
        orderBy: { order: 'asc' },
      },
    },
  }) as Promise<TripWithStops | null>;
}

async function persistPlan(
  client: PrismaClient,
  preferences: NormalizedPreferences,
  plan: StructuredItineraryPlan,
): Promise<TripWithStops> {
  const savedTrip = await client.$transaction(async (tx) => {
    const trip = await tx.trip.create({
      data: {
        goal: preferences.goal,
        pace: preferences.pace,
        budget: preferences.budgetTier,
        companions: preferences.companions,
        startTime: preferences.availableTime.start,
        endTime: preferences.availableTime.end,
        estimatedCost: plan.estimatedCost,
        totalDurationMinutes: plan.totalDurationMinutes,
        status: 'active',
      },
    });

    await tx.userPreferences.create({
      data: {
        tripId: trip.id,
        goal: preferences.goal,
        interests: JSON.stringify(preferences.interests),
        availableTime: JSON.stringify(preferences.availableTime),
        budget: preferences.budgetTier,
        companions: preferences.companions,
        pace: preferences.pace,
        constraints: JSON.stringify(preferences.constraints),
      },
    });

    await Promise.all(plan.stops.map(async (stop, index) => {
      let finalPlaceId = stop.placeId;
      if (!finalPlaceId) {
        const newPlaceId = `ai_gen_${Date.now()}_${index}`;
        await tx.place.create({
          data: {
            id: newPlaceId,
            nameAr: stop.placeNameAr || 'موقع جديد',
            nameEn: stop.placeNameEn || 'New Place',
            category: stop.category || 'local_experience',
            city: preferences.city || 'Unknown',
            region: preferences.region || 'Unknown',
            latitude: stop.latitude || 24.7136,
            longitude: stop.longitude || 46.6753,
            image: stop.imageUrl || 'https://images.unsplash.com/photo-1542051812871-7575008b49e6?auto=format&fit=crop&q=80&w=1200',
            estimatedCost: stop.estimatedCost,
            visitDurationMinutes: stop.durationMinutes,
            openingHours: stop.openingHours || 'Open 24 Hours',
            accessibility: 'unknown',
            availability: 'available',
            sourceType: 'ai_generated',
          },
        });
        finalPlaceId = newPlaceId;
      }

      return tx.tripStop.create({
        data: {
          tripId: trip.id,
          placeId: finalPlaceId,
          order: index + 1,
          arrivalTime: stop.arrivalTime,
          durationMinutes: stop.durationMinutes,
          travelTimeMinutes: stop.travelTimeMinutes,
          estimatedCost: stop.estimatedCost,
          reasonAr: stop.reasonAr,
          reasonEn: stop.reasonEn,
          status: 'scheduled',
        },
      });
    }));

    const loaded = await tx.trip.findUnique({
      where: { id: trip.id },
      include: {
        stops: {
          include: { place: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!loaded) {
      throw new ApiError(500, 'Trip was not available after persistence.', 'database_error');
    }

    return loaded as TripWithStops;
  });

  return savedTrip;
}
