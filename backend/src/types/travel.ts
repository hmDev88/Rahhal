import type { Place } from '@prisma/client';

export const TRAVEL_GOALS = [
  'culture',
  'local',
  'relaxation',
  'nature',
  'adventure',
  'food',
  'entertainment',
] as const;

export const TRAVEL_PACES = ['relaxed', 'balanced', 'intensive'] as const;
export const BUDGET_TIERS = ['budget', 'mid', 'premium'] as const;
export const GROUP_TYPES = ['solo', 'couple', 'family', 'friends'] as const;

export type TravelGoal = typeof TRAVEL_GOALS[number];
export type TravelPace = typeof TRAVEL_PACES[number];
export type BudgetTier = typeof BUDGET_TIERS[number];
export type GroupType = typeof GROUP_TYPES[number];
export type GenerationSource = 'gemini' | 'fallback';

export interface NormalizedPreferences {
  goal: TravelGoal;
  interests: string[];
  availableTime: {
    start: string;
    end: string;
  };
  availableMinutes: number;
  budgetTier: BudgetTier;
  maxBudget: number;
  companions: GroupType;
  pace: TravelPace;
  constraints: string[];
  city?: string;
  region?: string;
}

export type CandidatePlace = Place & {
  score: number;
  matchReasons: string[];
};

export interface StructuredPlanStop {
  placeId?: string;
  placeNameAr?: string;
  placeNameEn?: string;
  category?: string;
  latitude?: number;
  longitude?: number;
  openingHours?: string;
  imageUrl?: string;
  arrivalTime: string;
  durationMinutes: number;
  travelTimeMinutes: number;
  estimatedCost: number;
  reasonAr: string;
  reasonEn: string;
}

export interface StructuredItineraryPlan {
  goal: TravelGoal;
  pace: TravelPace;
  estimatedCost: number;
  totalDurationMinutes: number;
  stops: StructuredPlanStop[];
}
