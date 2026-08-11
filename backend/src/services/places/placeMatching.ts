import type { PrismaClient } from '@prisma/client';
import type { CandidatePlace, NormalizedPreferences, TravelGoal } from '../../types/travel';
import { getPaceRule } from '../itinerary/pace';

const GOAL_CATEGORIES: Record<TravelGoal, string[]> = {
  culture: ['heritage', 'culture', 'local_experience', 'food'],
  local: ['local_experience', 'food', 'heritage', 'culture'],
  relaxation: ['relaxation', 'nature', 'food'],
  nature: ['nature', 'relaxation', 'adventure'],
  adventure: ['adventure', 'nature', 'entertainment'],
  food: ['food', 'local_experience', 'culture'],
  entertainment: ['entertainment', 'food', 'local_experience', 'culture'],
};

const INTEREST_CATEGORIES: Record<string, string[]> = {
  museums: ['culture', 'heritage'],
  heritage: ['heritage', 'culture'],
  souqs: ['local_experience', 'food'],
  coffee: ['local_experience', 'food'],
  food: ['food', 'local_experience'],
  architecture: ['culture', 'heritage', 'entertainment'],
  nature: ['nature', 'relaxation'],
  desert: ['nature', 'adventure'],
  art: ['culture', 'local_experience'],
  shopping: ['local_experience', 'entertainment'],
  family: ['entertainment', 'relaxation', 'culture'],
  nightlife: ['entertainment', 'food'],
};

export async function selectCandidatePlaces(
  client: PrismaClient,
  preferences: NormalizedPreferences,
): Promise<CandidatePlace[]> {
  const places = await client.place.findMany({
    where: {
      availability: 'available',
      ...(preferences.city ? { city: preferences.city } : {}),
      ...(preferences.region ? { region: preferences.region } : {}),
    },
  });

  const scored = places
    .map((place) => {
      const { score, reasons } = scorePlace(place, preferences);
      return { ...place, score, matchReasons: reasons };
    })
    .filter((place) => place.score > 0)
    .sort((a, b) => b.score - a.score || a.estimatedCost - b.estimatedCost);

  return chooseCoherentRegion(scored, preferences);
}

export function scorePlace(
  place: { category: string; estimatedCost: number; accessibility: string },
  preferences: NormalizedPreferences,
): { score: number; reasons: string[] } {
  let score = 1;
  const reasons: string[] = [];
  const goalCategories = GOAL_CATEGORIES[preferences.goal];

  if (goalCategories.includes(place.category)) {
    score += 8 - goalCategories.indexOf(place.category);
    reasons.push(`goal:${preferences.goal}`);
  }

  for (const interest of preferences.interests) {
    const categories = INTEREST_CATEGORIES[interest] ?? [interest];
    if (categories.includes(place.category)) {
      score += 3;
      reasons.push(`interest:${interest}`);
    }
  }

  if (preferences.constraints.includes('nobudget') && place.estimatedCost === 0) {
    score += 3;
    reasons.push('constraint:nobudget');
  }
  if (preferences.constraints.includes('wheelchair') && place.accessibility.includes('wheelchair')) {
    score += 2;
    reasons.push('constraint:wheelchair');
  }
  if (preferences.constraints.includes('outdoor-view') && ['nature', 'relaxation', 'adventure'].includes(place.category)) {
    score += 2;
    reasons.push('constraint:outdoor-view');
  }
  if (preferences.constraints.includes('quiet-places') && ['relaxation', 'nature', 'culture'].includes(place.category)) {
    score += 2;
    reasons.push('constraint:quiet-places');
  }

  if (preferences.budgetTier === 'budget' && place.estimatedCost > 90) {
    score -= 3;
  }
  if (preferences.budgetTier === 'premium' && place.estimatedCost >= 80) {
    score += 1;
  }

  return { score, reasons };
}

function chooseCoherentRegion(places: CandidatePlace[], preferences: NormalizedPreferences): CandidatePlace[] {
  if (preferences.city || preferences.region) return places;

  const minStops = getPaceRule(preferences.pace).minStops;
  const groups = new Map<string, CandidatePlace[]>();
  for (const place of places) {
    const key = place.region;
    groups.set(key, [...(groups.get(key) ?? []), place]);
  }

  const ranked = Array.from(groups.values())
    .filter((group) => group.length >= minStops)
    .sort((a, b) => groupScore(b) - groupScore(a));

  return ranked[0] ?? places;
}

function groupScore(group: CandidatePlace[]): number {
  return group.reduce((sum, place) => sum + place.score, 0);
}
