import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';

export function correlationIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const existing = req.headers['x-correlation-id'];
  const correlationId = typeof existing === 'string' && existing.length ? existing : `corr_${randomUUID()}`;
  res.setHeader('X-Correlation-Id', correlationId);
  req.headers['x-correlation-id'] = correlationId;
  next();
}
