import type { TravelPace } from '../../types/travel';

export interface PaceRule {
  minStops: number;
  maxStops: number;
  targetStops: number;
  visitMultiplier: number;
  minVisitMinutes: number;
  maxVisitMinutes: number;
  travelMinutes: number;
}

export const PACE_RULES: Record<TravelPace, PaceRule> = {
  relaxed: {
    minStops: 2,
    maxStops: 3,
    targetStops: 3,
    visitMultiplier: 1.15,
    minVisitMinutes: 55,
    maxVisitMinutes: 95,
    travelMinutes: 12,
  },
  balanced: {
    minStops: 4,
    maxStops: 5,
    targetStops: 4,
    visitMultiplier: 0.85,
    minVisitMinutes: 40,
    maxVisitMinutes: 70,
    travelMinutes: 10,
  },
  intensive: {
    minStops: 6,
    maxStops: 8,
    targetStops: 6,
    visitMultiplier: 0.58,
    minVisitMinutes: 25,
    maxVisitMinutes: 45,
    travelMinutes: 8,
  },
};

export function getPaceRule(pace: TravelPace): PaceRule {
  return PACE_RULES[pace];
}

export function getTargetStopCount(pace: TravelPace, availableMinutes: number, candidateCount: number): number {
  const rule = getPaceRule(pace);
  const blockEstimate = rule.maxVisitMinutes + rule.travelMinutes;
  const timeBoundTarget = Math.floor(availableMinutes / blockEstimate);
  const target = Math.max(rule.minStops, Math.min(rule.targetStops, timeBoundTarget || rule.minStops));
  return Math.max(0, Math.min(rule.maxStops, target, candidateCount));
}

export function clampVisitDuration(baseMinutes: number, pace: TravelPace, maxPerStop: number): number {
  const rule = getPaceRule(pace);
  const paced = roundToNearestFive(baseMinutes * rule.visitMultiplier);
  const upper = Math.max(rule.minVisitMinutes, Math.min(rule.maxVisitMinutes, maxPerStop));
  return Math.max(rule.minVisitMinutes, Math.min(paced, upper));
}

function roundToNearestFive(value: number): number {
  return Math.max(5, Math.round(value / 5) * 5);
}
