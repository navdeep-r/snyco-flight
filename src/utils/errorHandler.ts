import { NextFunction, Request, Response } from 'express';
import { logger } from './logger.js';

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  logger.error({ err, correlationId: req.headers['x-correlation-id'] ?? null }, 'Unhandled error');
  const payload = {
    error: {
      code: 'internal_error',
      message: err instanceof Error ? err.message : 'Unexpected server error'
    }
  };
  res.status(500).json(payload);
}
