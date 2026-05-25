import { Router } from 'express';
import { searchProviderFlights, pollProviderSession } from '../services/providerService.js';
import { InvalidRequestError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

const router = Router();

function sanitizeSession(session: any) {
  const { rawPayload, ...rest } = session;
  return rest;
}

router.post('/search', async (req, res, next) => {
  const requestId = req.headers['x-correlation-id'] ?? 'unknown';
  try {
    const payload = req.body;
    if (!payload.origin || !payload.destination || !payload.departureDate || !payload.adults) {
      throw new InvalidRequestError('origin, destination, departureDate, and adults are required');
    }

    const session = await searchProviderFlights({
      provider: payload.provider ?? 'amadeus',
      origin: payload.origin,
      destination: payload.destination,
      departureDate: payload.departureDate,
      returnDate: payload.returnDate,
      adults: payload.adults,
      cabinClass: payload.cabinClass,
      maxResults: payload.maxResults ?? 5
    });

    res.status(session.status === 'completed' ? 200 : 202).json({
      requestId,
      provider: session.provider,
      sessionId: session.sessionId,
      status: session.status,
      pollingSupported: session.pollingSupported,
      offers: session.offers,
      errorCode: session.errorCode,
      errorMessage: session.errorMessage
    });
  } catch (err) {
    logger.error({ err, requestId }, 'Provider search failed');
    next(err);
  }
});

router.get('/status/:sessionId', async (req, res, next) => {
  const requestId = req.headers['x-correlation-id'] ?? 'unknown';
  try {
    const session = await pollProviderSession(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ requestId, error: { code: 'session_not_found', message: 'Session not found' } });
    }

    res.json({
      requestId,
      provider: session.provider,
      sessionId: session.sessionId,
      status: session.status,
      pollingSupported: session.pollingSupported,
      offers: session.offers,
      errorCode: session.errorCode,
      errorMessage: session.errorMessage
    });
  } catch (err) {
    logger.error({ err, requestId }, 'Provider session poll failed');
    next(err);
  }
});

export { router as flightsRouter };
