import { z } from 'zod';
import type { CandidatePlace, NormalizedPreferences, StructuredItineraryPlan } from '../types/travel';
import { getPaceRule } from '../services/itinerary/pace';
import { formatClock24, normalizeForwardClock, parseClockToMinutes } from '../utils/time';
import { GeminiValidationError } from '../utils/errors';

export const geminiResponseJsonSchema = {
  type: 'object',
  properties: {
    goal: { type: 'string' },
    pace: { type: 'string' },
    estimatedCost: { type: 'integer' },
    totalDurationMinutes: { type: 'integer' },
    stops: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          placeId: { type: 'string' },
          arrivalTime: { type: 'string', description: '24-hour HH:MM local time' },
          durationMinutes: { type: 'integer' },
          travelTimeMinutes: { type: 'integer', description: 'Travel time to the next stop in minutes; 0 for the final stop' },
          estimatedCost: { type: 'integer' },
          reasonAr: { type: 'string' },
          reasonEn: { type: 'string' },
        },
        required: [
          'placeId',
          'arrivalTime',
          'durationMinutes',
          'travelTimeMinutes',
          'estimatedCost',
          'reasonAr',
          'reasonEn',
        ],
      },
    },
  },
  required: ['goal', 'pace', 'estimatedCost', 'totalDurationMinutes', 'stops'],
} as const;

export const GeminiPlanSchema = z.object({
  goal: z.enum(['culture', 'local', 'relaxation', 'nature', 'adventure', 'food', 'entertainment']),
  pace: z.enum(['relaxed', 'balanced', 'intensive']),
  estimatedCost: z.coerce.number().int().min(0),
  totalDurationMinutes: z.coerce.number().int().min(1),
  stops: z.array(z.object({
    placeId: z.string().min(1),
    arrivalTime: z.string().min(4),
    durationMinutes: z.coerce.number().int().min(15).max(240),
    travelTimeMinutes: z.coerce.number().int().min(0).max(120),
    estimatedCost: z.coerce.number().int().min(0),
    reasonAr: z.string().min(3),
    reasonEn: z.string().min(3),
  })),
});

export function validateStructuredItinerary(
  raw: unknown,
  candidatePlaces: CandidatePlace[],
  preferences: NormalizedPreferences,
): StructuredItineraryPlan {
  const parsed = GeminiPlanSchema.safeParse(raw);
  if (!parsed.success) {
    throw new GeminiValidationError('Gemini returned malformed itinerary JSON.', parsed.error.flatten());
  }

  const plan = parsed.data;
  const rule = getPaceRule(preferences.pace);

  if (plan.goal !== preferences.goal || plan.pace !== preferences.pace) {
    throw new GeminiValidationError('Gemini output did not preserve the requested goal and pace.');
  }

  if (plan.stops.length < rule.minStops || plan.stops.length > rule.maxStops) {
    throw new GeminiValidationError(`Gemini returned ${plan.stops.length} stops for ${preferences.pace}; expected ${rule.minStops}-${rule.maxStops}.`);
  }

  const validPlaceIds = new Set(candidatePlaces.map((place) => place.id));
  const seenPlaceIds = new Set<string>();
  const startMinutes = parseClockToMinutes(preferences.availableTime.start);
  const latestEndMinutes = startMinutes + preferences.availableMinutes + 15;
  let previousArrival: number | null = null;
  let previousDuration = 0;
  let previousTravel = 0;
  let computedEnd = startMinutes;

  const normalizedStops = plan.stops.map((stop, index) => {
    if (!validPlaceIds.has(stop.placeId)) {
      throw new GeminiValidationError(`Gemini returned unknown placeId: ${stop.placeId}`);
    }
    if (seenPlaceIds.has(stop.placeId)) {
      throw new GeminiValidationError(`Gemini returned duplicate placeId: ${stop.placeId}`);
    }
    seenPlaceIds.add(stop.placeId);

    const arrival = normalizeForwardClock(stop.arrivalTime, startMinutes);
    if (!Number.isFinite(arrival)) {
      throw new GeminiValidationError(`Gemini returned invalid arrivalTime for ${stop.placeId}.`);
    }
    if (index === 0 && arrival < startMinutes - 5) {
      throw new GeminiValidationError('Gemini scheduled the first stop before the requested start time.');
    }
    if (previousArrival !== null) {
      const expected = previousArrival + previousDuration + previousTravel;
      if (arrival + 10 < expected) {
        throw new GeminiValidationError('Gemini returned inconsistent stop timing.');
      }
    }

    previousArrival = arrival;
    previousDuration = stop.durationMinutes;
    previousTravel = stop.travelTimeMinutes;
    computedEnd = arrival + stop.durationMinutes;

    return {
      ...stop,
      arrivalTime: formatClock24(arrival),
      travelTimeMinutes: index === plan.stops.length - 1 ? 0 : stop.travelTimeMinutes,
    };
  });

  if (computedEnd > latestEndMinutes) {
    throw new GeminiValidationError('Gemini schedule exceeds the requested available time.');
  }

  const computedCost = normalizedStops.reduce((sum, stop) => sum + stop.estimatedCost, 0);
  if (computedCost > Math.round(preferences.maxBudget * 1.2)) {
    throw new GeminiValidationError('Gemini estimated cost is not compatible with the requested budget.');
  }

  return {
    goal: plan.goal,
    pace: plan.pace,
    estimatedCost: computedCost,
    totalDurationMinutes: Math.max(1, computedEnd - startMinutes),
    stops: normalizedStops,
  };
}
