import { z } from 'zod';
import {
  BUDGET_TIERS,
  GROUP_TYPES,
  TRAVEL_GOALS,
  TRAVEL_PACES,
  type BudgetTier,
  type GroupType,
  type NormalizedPreferences,
  type TravelPace,
} from '../types/travel';
import { addMinutesToClock, DEFAULT_START_TIME, minutesBetween, parseClockToMinutes } from '../utils/time';
import { ApiError } from '../utils/errors';

const BUDGET_LIMITS: Record<BudgetTier, number> = {
  budget: 120,
  mid: 300,
  premium: 800,
};

const rawGenerateRequestSchema = z.object({
  goal: z.enum(TRAVEL_GOALS).default('culture'),
  interests: z.array(z.string()).default([]),
  availableTime: z.object({
    start: z.string(),
    end: z.string(),
  }).optional(),
  hours: z.coerce.number().min(1).max(12).optional(),
  budget: z.union([z.enum(BUDGET_TIERS), z.coerce.number().int().min(0)]).default('mid'),
  companions: z.enum(GROUP_TYPES).optional(),
  groupType: z.enum(GROUP_TYPES).optional(),
  pace: z.union([z.enum(TRAVEL_PACES), z.literal('intense')]).default('balanced'),
  constraints: z.array(z.string()).default([]),
  city: z.string().min(1).optional(),
  region: z.string().min(1).optional(),
}).passthrough();

export type RawGenerateItineraryRequest = z.input<typeof rawGenerateRequestSchema>;

export function normalizePreferenceRequest(input: unknown): NormalizedPreferences {
  const parsed = rawGenerateRequestSchema.parse(input);
  const pace = normalizePace(parsed.pace);
  const budgetTier = normalizeBudgetTier(parsed.budget);
  const start = parsed.availableTime?.start ?? DEFAULT_START_TIME;

  if (!Number.isFinite(parseClockToMinutes(start))) {
    throw new ApiError(400, 'Invalid availableTime.start. Expected HH:MM or HH:MM AM/PM.', 'invalid_preferences');
  }

  const end = parsed.availableTime?.end
    ?? addMinutesToClock(start, Math.round((parsed.hours ?? 5) * 60));

  const availableMinutes = parsed.hours
    ? Math.round(parsed.hours * 60)
    : minutesBetween(start, end);

  if (!Number.isFinite(availableMinutes) || availableMinutes < 45) {
    throw new ApiError(400, 'Invalid available time. Provide hours or a valid availableTime start/end window.', 'invalid_preferences');
  }

  return {
    goal: parsed.goal,
    interests: uniqueStrings(parsed.interests),
    availableTime: { start, end },
    availableMinutes,
    budgetTier,
    maxBudget: typeof parsed.budget === 'number' ? parsed.budget : BUDGET_LIMITS[budgetTier],
    companions: parsed.companions ?? parsed.groupType ?? 'solo',
    pace,
    constraints: uniqueStrings(parsed.constraints),
    city: parsed.city,
    region: parsed.region,
  };
}

function normalizePace(value: TravelPace | 'intense'): TravelPace {
  return value === 'intense' ? 'intensive' : value;
}

function normalizeBudgetTier(value: BudgetTier | number): BudgetTier {
  if (typeof value !== 'number') return value;
  if (value <= BUDGET_LIMITS.budget) return 'budget';
  if (value <= BUDGET_LIMITS.mid) return 'mid';
  return 'premium';
}

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}
