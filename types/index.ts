// ============================================================
// RAHHAL | رحّال — TypeScript Types
// ============================================================

export type Language = 'ar' | 'en';
export type Dir = 'rtl' | 'ltr';

export type TravelGoal =
  | 'culture'
  | 'local'
  | 'relaxation'
  | 'nature'
  | 'adventure'
  | 'food'
  | 'entertainment';

export type BudgetTier = 'budget' | 'mid' | 'premium';
export type TravelPace = 'relaxed' | 'balanced' | 'intensive';
export type GroupType = 'solo' | 'couple' | 'family' | 'friends';

export interface L10n {
  ar: string;
  en: string;
}

export interface Stop {
  id: string;
  tripStopId?: string;
  name: L10n;
  category: L10n;
  description: L10n;
  arrivalTime: string;       // e.g. "04:00 PM"
  duration: L10n;            // e.g. "1.5 hrs" / "١.٥ ساعة"
  travelToNext?: L10n;       // e.g. "10 min walk"
  cost: L10n;
  image: string;
  reason: L10n;              // Why it matches the user's goal
  address?: L10n;
  openHours?: L10n;
  latitude?: number;
  longitude?: number;
  sourceType?: 'sample' | 'estimated' | 'verified' | 'live';
  isFree?: boolean;
  isVerified?: boolean;
}

export interface Itinerary {
  id: string;
  city: L10n;
  region: L10n;
  goal: TravelGoal;
  totalDuration: L10n;
  totalCost: L10n;
  stops: Stop[];
  generatedAt: string;
  estimatedCost?: number;
  totalDurationMinutes?: number;
  generationSource?: 'gemini' | 'fallback';
}

export interface UserPreferences {
  city: string;
  goal: TravelGoal;
  interests: string[];
  budget: BudgetTier;
  pace: TravelPace;
  groupType: GroupType;
  hours: number;
  constraints: string[];
}

export interface SmartBellEvent {
  id: string;
  title: L10n;
  description: L10n;
  timeAvailable: L10n;
  distance: L10n;
  spot: Stop;
  goalAlignment: L10n;
  dismissed: boolean;
  accepted: boolean;
  timestamp: number;
}

export type DisruptionType =
  | 'traffic'
  | 'closure'
  | 'destination_closed'
  | 'overcrowding'
  | 'weather'
  | 'delay'
  | 'fatigue'
  | 'budget'
  | 'budget_change';

export interface AdaptEvent {
  id: string;
  proposalId?: string;
  replacementPlaceId?: string;
  disruptionType: DisruptionType;
  trigger: L10n;
  description: L10n;
  alternative: Stop;
  timeDelta: L10n;
  costDelta: L10n;
  distanceDelta: L10n;
  goalAlignment: L10n;
  affectedStopId: string;
}

export interface FeaturedCity {
  id: string;
  name: L10n;
  region: L10n;
  tag: L10n;
  tagline: L10n;
  image: string;
  destinationCount: number;
}

export interface CompletedTrip {
  id: string;
  title: L10n;
  city: L10n;
  region?: L10n;
  completedAt: L10n;
  completedStopsCount: number;
  stops: Stop[];
  itinerary: Itinerary;
}

export type AppScreen =
  | 'splash'
  | 'discover'
  | 'personalization'
  | 'generating'
  | 'itinerary'
  | 'companion'
  | 'trips'
  | 'profile';
