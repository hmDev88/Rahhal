import './setup';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/database/prisma';
import { seedDatabase } from '../prisma/seed';
import { normalizePreferenceRequest } from '../src/schemas/preferences.schema';
import { selectCandidatePlaces } from '../src/services/places/placeMatching';
import { validateStructuredItinerary } from '../src/schemas/gemini.schema';

const app = createApp(prisma);

const basePreferences = {
  goal: 'culture',
  interests: ['heritage', 'food'],
  hours: 5,
  budget: 'mid',
  groupType: 'friends',
  pace: 'balanced',
  constraints: [],
};

beforeEach(async () => {
  vi.restoreAllMocks();
  process.env.GEMINI_API_KEY = '';
  await prisma.tripAdaptation.deleteMany();
  await prisma.contextSuggestion.deleteMany();
  await prisma.tripStop.deleteMany();
  await prisma.userPreferences.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.place.deleteMany();
  await seedDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('RAHHAL MVP backend', () => {
  it.each([
    ['relaxed', 2, 3],
    ['balanced', 4, 5],
    ['intensive', 6, 8],
  ])('%s pace returns the required stop range', async (pace, min, max) => {
    const res = await request(app)
      .post('/api/v1/itineraries/generate')
      .send({ ...basePreferences, pace });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.stops.length).toBeGreaterThanOrEqual(min);
    expect(res.body.data.stops.length).toBeLessThanOrEqual(max);
    expect(res.body.data.pace).toBe(pace);
  });

  it('persists the actual frontend preference fields', async () => {
    const res = await request(app)
      .post('/api/v1/itineraries/generate')
      .send({
        goal: 'local',
        interests: ['coffee', 'souqs'],
        hours: 6,
        budget: 'budget',
        groupType: 'family',
        pace: 'relaxed',
        constraints: ['wheelchair'],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.goal).toBe('local');
    expect(res.body.data.companions).toBe('family');
    expect(res.body.data.startTime).toBe('16:00');
    expect(res.body.data.endTime).toBe('22:00');

    const stored = await prisma.userPreferences.findUnique({
      where: { tripId: res.body.data.tripId },
    });
    expect(stored?.goal).toBe('local');
    expect(JSON.parse(stored?.interests ?? '[]')).toEqual(['coffee', 'souqs']);
    expect(JSON.parse(stored?.constraints ?? '[]')).toEqual(['wheelchair']);
  });

  it('rejects invalid Gemini structured output', async () => {
    const preferences = normalizePreferenceRequest(basePreferences);
    const candidates = await selectCandidatePlaces(prisma, preferences);

    expect(() => validateStructuredItinerary({
      goal: preferences.goal,
      pace: preferences.pace,
      estimatedCost: 0,
      totalDurationMinutes: 60,
      stops: [{
        placeId: 'not_a_real_place',
        arrivalTime: '16:00',
        durationMinutes: 45,
        travelTimeMinutes: 10,
        estimatedCost: 0,
        reasonAr: 'سبب مناسب',
        reasonEn: 'Valid reason',
      }],
    }, candidates, preferences)).toThrow(/expected 4-5|unknown placeId/i);
  });

  it('handles Gemini failure with a safe fallback itinerary', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    const res = await request(app)
      .post('/api/v1/itineraries/generate')
      .send(basePreferences);

    expect(res.status).toBe(201);
    expect(res.body.data.generationSource).toBe('fallback');
    expect(res.body.data.warnings.length).toBeGreaterThan(0);
    expect(res.body.data.stops.length).toBeGreaterThanOrEqual(4);
  });

  it('persists and retrieves generated trips', async () => {
    const generated = await generateTrip();
    const res = await request(app).get(`/api/v1/trips/${generated.tripId}`);

    expect(res.status).toBe(200);
    expect(res.body.data.tripId).toBe(generated.tripId);
    expect(res.body.data.stops.length).toBe(generated.stops.length);
  });

  it('Smart Bell can return one valid recommendation', async () => {
    const trip = await generateTrip();
    const current = trip.stops[0];

    const res = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/context`)
      .send({
        latitude: current.latitude,
        longitude: current.longitude,
        remainingTimeMinutes: 60,
        currentStopId: current.id,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.suggest).toBe(true);
    expect(res.body.data.place.id).toBeTruthy();
  });

  it('Smart Bell can return suggest false', async () => {
    const trip = await generateTrip();
    const current = trip.stops[0];

    const res = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/context`)
      .send({
        latitude: current.latitude,
        longitude: current.longitude,
        remainingTimeMinutes: 5,
        currentStopId: current.id,
      });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ suggest: false });
  });

  it('Dynamic Adapt returns a non-destructive proposal', async () => {
    const trip = await generateTrip();
    const originalStopId = trip.stops[0].id;
    const before = await firstTripStopPlaceId(trip.tripId);

    const res = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/replan`)
      .send({ affectedStopId: originalStopId, reason: 'traffic' });

    const after = await firstTripStopPlaceId(trip.tripId);
    expect(res.status).toBe(200);
    expect(res.body.data.adaptationId).toBeTruthy();
    expect(res.body.data.replacement.id).toBeTruthy();
    expect(after).toBe(before);
  });

  it('confirming Dynamic Adapt changes the correct stop', async () => {
    const trip = await generateTrip();
    const proposal = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/replan`)
      .send({ affectedStopId: trip.stops[0].id, reason: 'traffic' });

    const replacementId = proposal.body.data.replacement.id;
    const confirmed = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/replan/confirm`)
      .send({ adaptationId: proposal.body.data.adaptationId });

    expect(confirmed.status).toBe(200);
    expect(confirmed.body.data.confirmed).toBe(true);
    expect(confirmed.body.data.trip.stops[0].id).toBe(replacementId);
  });

  it('keeping the current plan leaves the trip unchanged', async () => {
    const trip = await generateTrip();
    const before = await firstTripStopPlaceId(trip.tripId);
    const proposal = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/replan`)
      .send({ affectedStopId: trip.stops[0].id, reason: 'traffic' });

    const kept = await request(app)
      .post(`/api/v1/trips/${trip.tripId}/replan/confirm`)
      .send({ adaptationId: proposal.body.data.adaptationId, keepCurrent: true });

    const after = await firstTripStopPlaceId(trip.tripId);
    expect(kept.status).toBe(200);
    expect(kept.body.data.keptCurrent).toBe(true);
    expect(after).toBe(before);
  });

  it('returns a frontend-compatible itinerary response', async () => {
    const trip = await generateTrip();
    const stop = trip.stops[0];

    expect(trip.tripId).toBeTruthy();
    expect(trip.totalDuration.ar).toBeTruthy();
    expect(trip.totalCost.en).toMatch(/SAR|Free/);
    expect(stop.id).toBeTruthy();
    expect(stop.nameAr).toBeTruthy();
    expect(stop.nameEn).toBeTruthy();
    expect(stop.durationMinutes).toBeTypeOf('number');
    expect(stop.reasonAr).toBeTruthy();
    expect(stop.reasonEn).toBeTruthy();
  });
});

async function generateTrip(overrides: Record<string, unknown> = {}) {
  const res = await request(app)
    .post('/api/v1/itineraries/generate')
    .send({ ...basePreferences, ...overrides });

  expect(res.status).toBe(201);
  return res.body.data;
}

async function firstTripStopPlaceId(tripId: string) {
  const stop = await prisma.tripStop.findFirst({
    where: { tripId },
    orderBy: { order: 'asc' },
  });
  return stop?.placeId;
}
