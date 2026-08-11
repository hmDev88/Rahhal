import type { CandidatePlace, NormalizedPreferences, StructuredItineraryPlan, StructuredPlanStop } from '../../types/travel';
import { ApiError } from '../../utils/errors';
import { formatClock24, parseClockToMinutes } from '../../utils/time';
import { clampVisitDuration, getPaceRule, getTargetStopCount } from './pace';

const CATEGORY_LABELS: Record<string, string> = {
  heritage: 'heritage',
  culture: 'culture',
  food: 'food',
  local_experience: 'local experience',
  nature: 'nature',
  relaxation: 'relaxation',
  adventure: 'adventure',
  entertainment: 'entertainment',
};

export function createFallbackStructuredPlan(
  preferences: NormalizedPreferences,
  candidatePlaces: CandidatePlace[],
): StructuredItineraryPlan {
  const rule = getPaceRule(preferences.pace);
  const targetStopCount = getTargetStopCount(preferences.pace, preferences.availableMinutes, candidatePlaces.length);

  if (targetStopCount < rule.minStops) {
    throw new ApiError(422, 'Not enough suitable places to satisfy the selected travel pace.', 'no_suitable_places');
  }

  const selected = selectWithinBudget(candidatePlaces, targetStopCount, preferences.maxBudget);
  if (selected.length < rule.minStops) {
    throw new ApiError(422, 'No suitable place set can satisfy the requested pace and budget.', 'no_suitable_places');
  }

  const travelMinutes = rule.travelMinutes;
  const visitBudget = Math.floor((preferences.availableMinutes - (selected.length - 1) * travelMinutes) / selected.length);
  let cursor = parseClockToMinutes(preferences.availableTime.start);
  const stops: StructuredPlanStop[] = [];

  selected.forEach((place, index) => {
    const durationMinutes = clampVisitDuration(place.visitDurationMinutes, preferences.pace, visitBudget);
    const travelTimeMinutes = index === selected.length - 1 ? 0 : travelMinutes;

    stops.push({
      placeId: place.id,
      arrivalTime: formatClock24(cursor),
      durationMinutes,
      travelTimeMinutes,
      estimatedCost: place.estimatedCost,
      reasonAr: buildReasonAr(place, preferences),
      reasonEn: buildReasonEn(place, preferences),
    });

    cursor += durationMinutes + travelTimeMinutes;
  });

  return {
    goal: preferences.goal,
    pace: preferences.pace,
    estimatedCost: stops.reduce((sum, stop) => sum + stop.estimatedCost, 0),
    totalDurationMinutes: Math.max(1, cursor - parseClockToMinutes(preferences.availableTime.start)),
    stops,
  };
}

function selectWithinBudget(
  candidates: CandidatePlace[],
  targetStopCount: number,
  maxBudget: number,
): CandidatePlace[] {
  const selected: CandidatePlace[] = [];
  let runningCost = 0;

  for (const place of candidates) {
    if (selected.length >= targetStopCount) break;
    if (runningCost + place.estimatedCost <= maxBudget || selected.length < Math.min(2, targetStopCount)) {
      selected.push(place);
      runningCost += place.estimatedCost;
    }
  }

  if (selected.length < targetStopCount) {
    for (const place of candidates) {
      if (selected.length >= targetStopCount) break;
      if (!selected.some((existing) => existing.id === place.id)) {
        selected.push(place);
      }
    }
  }

  return selected;
}

function buildReasonAr(place: CandidatePlace, preferences: NormalizedPreferences): string {
  const category = CATEGORY_LABELS[place.category] ?? place.category;
  return `يتوافق هذا التوقف مع هدف رحلتك (${preferences.goal}) ويضيف تجربة ${category} ضمن وقتك وميزانيتك.`;
}

function buildReasonEn(place: CandidatePlace, preferences: NormalizedPreferences): string {
  const category = CATEGORY_LABELS[place.category] ?? place.category;
  return `Matches your ${preferences.goal} goal with a ${category} stop that fits the selected pace, time, and budget.`;
}
