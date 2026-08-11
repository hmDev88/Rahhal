import type { PrismaClient } from '@prisma/client';
import { ApiError } from '../../utils/errors';
import { parseClockToMinutes } from '../../utils/time';
import { getTripItinerary, loadTripWithStops } from './itinerary.service';

export async function updateTrip(tripId: string, input: unknown, client: PrismaClient) {
  const body = input as Record<string, unknown>;
  const data: Record<string, string | number> = {};

  for (const key of ['status', 'startTime', 'endTime', 'budget', 'companions'] as const) {
    if (typeof body[key] === 'string') data[key] = body[key] as string;
  }

  if (typeof body.estimatedCost === 'number') data.estimatedCost = Math.round(body.estimatedCost);
  if (typeof body.totalDurationMinutes === 'number') data.totalDurationMinutes = Math.round(body.totalDurationMinutes);

  await client.trip.update({ where: { id: tripId }, data });
  return getTripItinerary(tripId, client);
}

export async function deleteTrip(tripId: string, client: PrismaClient) {
  await client.trip.delete({ where: { id: tripId } });
  return { deleted: true, tripId };
}

export async function updateTripStop(tripId: string, stopId: string, input: unknown, client: PrismaClient) {
  const existing = await findTripStop(client, tripId, stopId);
  const body = input as Record<string, unknown>;
  const data: Record<string, string | number> = {};

  if (typeof body.arrivalTime === 'string') data.arrivalTime = body.arrivalTime;
  if (typeof body.durationMinutes === 'number') data.durationMinutes = Math.round(body.durationMinutes);
  if (typeof body.travelTimeMinutes === 'number') data.travelTimeMinutes = Math.round(body.travelTimeMinutes);
  if (typeof body.estimatedCost === 'number') data.estimatedCost = Math.round(body.estimatedCost);
  if (typeof body.status === 'string') data.status = body.status;

  await client.$transaction(async (tx) => {
    await tx.tripStop.update({ where: { id: existing.id }, data });
    await recalculateTripTotals(tx as PrismaClient, tripId);
  });

  return getTripItinerary(tripId, client);
}

export async function deleteTripStop(tripId: string, stopId: string, client: PrismaClient) {
  const existing = await findTripStop(client, tripId, stopId);

  await client.$transaction(async (tx) => {
    await tx.tripStop.delete({ where: { id: existing.id } });
    const remaining = await tx.tripStop.findMany({
      where: { tripId },
      orderBy: { order: 'asc' },
    });

    for (const [index, stop] of remaining.entries()) {
      await tx.tripStop.update({
        where: { id: stop.id },
        data: { order: index + 1 },
      });
    }

    await recalculateTripTotals(tx as PrismaClient, tripId);
  });

  return getTripItinerary(tripId, client);
}

export async function replaceTripStop(
  tripId: string,
  stopId: string,
  input: unknown,
  client: PrismaClient,
) {
  const existing = await findTripStop(client, tripId, stopId);
  const body = input as Record<string, unknown>;
  const replacementPlaceId = typeof body.replacementPlaceId === 'string'
    ? body.replacementPlaceId
    : typeof body.placeId === 'string'
      ? body.placeId
      : null;

  if (!replacementPlaceId) {
    throw new ApiError(400, 'replacementPlaceId is required.', 'invalid_stop_id');
  }

  const replacement = await client.place.findUnique({ where: { id: replacementPlaceId } });
  if (!replacement) {
    throw new ApiError(404, 'Replacement place not found.', 'invalid_place_id');
  }

  await client.$transaction(async (tx) => {
    await tx.tripStop.update({
      where: { id: existing.id },
      data: {
        placeId: replacement.id,
        durationMinutes: typeof body.durationMinutes === 'number'
          ? Math.round(body.durationMinutes)
          : Math.min(existing.durationMinutes, replacement.visitDurationMinutes),
        estimatedCost: replacement.estimatedCost,
        reasonAr: typeof body.reasonAr === 'string'
          ? body.reasonAr
          : 'بديل مناسب يحافظ على هدف الرحلة مع أقل تغيير ممكن.',
        reasonEn: typeof body.reasonEn === 'string'
          ? body.reasonEn
          : 'A suitable replacement that preserves the trip goal with minimal disruption.',
      },
    });
    await recalculateTripTotals(tx as PrismaClient, tripId);
  });

  return getTripItinerary(tripId, client);
}

export async function findTripStop(client: PrismaClient, tripId: string, stopId: string) {
  const stop = await client.tripStop.findFirst({
    where: {
      tripId,
      OR: [
        { id: stopId },
        { placeId: stopId },
      ],
    },
    include: { place: true },
  });

  if (!stop) {
    throw new ApiError(404, 'Trip stop not found.', 'invalid_stop_id');
  }

  return stop;
}

export async function recalculateTripTotals(client: PrismaClient, tripId: string) {
  const trip = await loadTripWithStops(client, tripId);
  if (!trip) return;

  const sortedStops = [...trip.stops].sort((a, b) => a.order - b.order);
  const estimatedCost = sortedStops.reduce((sum, stop) => sum + stop.estimatedCost, 0);
  const startMinutes = parseClockToMinutes(trip.startTime);
  const lastStop = sortedStops[sortedStops.length - 1];
  const totalDurationMinutes = lastStop
    ? Math.max(1, parseClockToMinutes(lastStop.arrivalTime) + lastStop.durationMinutes - startMinutes)
    : 0;

  await client.trip.update({
    where: { id: tripId },
    data: { estimatedCost, totalDurationMinutes },
  });
}
