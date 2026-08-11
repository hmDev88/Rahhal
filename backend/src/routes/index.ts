import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { asyncHandler } from '../middleware/asyncHandler';
import { generateAndPersistItinerary, getTripItinerary } from '../services/itinerary/itinerary.service';
import {
  deleteTrip,
  deleteTripStop,
  replaceTripStop,
  updateTrip,
  updateTripStop,
} from '../services/itinerary/tripPersistence.service';
import { getSmartBellRecommendation } from '../services/smartBell/smartBell.service';
import { confirmTripReplan, proposeTripReplan } from '../services/dynamicAdapt/dynamicAdapt.service';
import { ApiError } from '../utils/errors';

export function createApiRouter(client: PrismaClient) {
  const router = Router();

  router.post('/itineraries/generate', asyncHandler(async (req, res) => {
    const data = await generateAndPersistItinerary(req.body, client);
    res.status(201).json({ success: true, data });
  }));

  router.get('/itineraries/:id', asyncHandler(async (req, res) => {
    const data = await getTripItinerary(routeParam(req.params.id), client);
    res.json({ success: true, data });
  }));

  router.post('/itineraries/:id/alternative-stop', asyncHandler(async (req, res) => {
    const data = await proposeTripReplan(routeParam(req.params.id), {
      affectedStopId: req.body.stopId,
      reason: req.body.reason ?? 'traffic',
    }, client);
    res.json({ success: true, data });
  }));

  router.get('/places', asyncHandler(async (req, res) => {
    const where: Record<string, string> = { availability: 'available' };
    for (const key of ['city', 'region', 'category'] as const) {
      if (typeof req.query[key] === 'string') where[key] = req.query[key] as string;
    }

    const places = await client.place.findMany({
      where,
      orderBy: [{ region: 'asc' }, { city: 'asc' }, { category: 'asc' }],
    });

    res.json({ success: true, data: places });
  }));

  router.get('/places/nearby', asyncHandler(async (req, res) => {
    const places = await client.place.findMany({
      where: { availability: 'available' },
      take: Number(req.query.limit ?? 12),
    });
    res.json({ success: true, data: places });
  }));

  router.get('/places/:id', asyncHandler(async (req, res) => {
    const place = await client.place.findUnique({ where: { id: routeParam(req.params.id) } });
    if (!place) throw new ApiError(404, 'Place not found.', 'invalid_place_id');
    res.json({ success: true, data: place });
  }));

  router.get('/trips/:id', asyncHandler(async (req, res) => {
    const data = await getTripItinerary(routeParam(req.params.id), client);
    res.json({ success: true, data });
  }));

  router.patch('/trips/:id', asyncHandler(async (req, res) => {
    const data = await updateTrip(routeParam(req.params.id), req.body, client);
    res.json({ success: true, data });
  }));

  router.delete('/trips/:id', asyncHandler(async (req, res) => {
    const data = await deleteTrip(routeParam(req.params.id), client);
    res.json({ success: true, data });
  }));

  router.patch('/trips/:id/stops/:stopId', asyncHandler(async (req, res) => {
    const data = await updateTripStop(routeParam(req.params.id), routeParam(req.params.stopId), req.body, client);
    res.json({ success: true, data });
  }));

  router.delete('/trips/:id/stops/:stopId', asyncHandler(async (req, res) => {
    const data = await deleteTripStop(routeParam(req.params.id), routeParam(req.params.stopId), client);
    res.json({ success: true, data });
  }));

  router.post('/trips/:id/stops/:stopId/replace', asyncHandler(async (req, res) => {
    const data = await replaceTripStop(routeParam(req.params.id), routeParam(req.params.stopId), req.body, client);
    res.json({ success: true, data });
  }));

  router.post('/trips/:id/context', asyncHandler(async (req, res) => {
    const data = await getSmartBellRecommendation(routeParam(req.params.id), req.body, client);
    res.json({ success: true, data });
  }));

  router.post('/trips/:id/replan', asyncHandler(async (req, res) => {
    const data = await proposeTripReplan(routeParam(req.params.id), req.body, client);
    res.json({ success: true, data });
  }));

  router.post('/trips/:id/replan/confirm', asyncHandler(async (req, res) => {
    const data = await confirmTripReplan(routeParam(req.params.id), req.body, client);
    res.json({ success: true, data });
  }));

  router.get('/planning/config/step/:step', asyncHandler(async (req, res) => {
    const step = Number(routeParam(req.params.step));
    if (!Number.isInteger(step) || step < 1 || step > 7) {
      throw new ApiError(400, 'Planning step must be between 1 and 7.', 'invalid_step');
    }

    res.json({
      success: true,
      data: {
        step,
        totalSteps: 7,
        theme: {
          backgroundColor: '#14201D',
          textureOpacity: 0.62,
          footerBackgroundColor: '#14201D',
        },
      },
    });
  }));

  return router;
}

function routeParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}
