import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/errors';

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new ApiError(404, 'Route not found.', 'route_not_found'));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      code: 'invalid_request',
      message: 'Request validation failed.',
      details: error.flatten(),
    });
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    success: false,
    code: 'internal_error',
    message: 'Unexpected server error.',
  });
};
