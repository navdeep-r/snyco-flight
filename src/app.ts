import express from 'express';
import { json } from 'express';
import { routes } from './routes.js';
import { correlationIdMiddleware } from './utils/correlationId.js';
import { logger } from './utils/logger.js';
import { ProviderError } from './utils/errors.js';

const app = express();

app.use(json());
app.use(correlationIdMiddleware);
app.use((req, _res, next) => {
  next();
});
app.use('/provider', routes);

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error({ err, requestId: req.headers['x-correlation-id'] ?? 'unknown' }, 'Unhandled error');
  if (err instanceof ProviderError) {
    return res.status(err.statusCode).json({
      requestId: req.headers['x-correlation-id'] ?? 'unknown',
      error: { code: err.code, message: err.message }
    });
  }

  res.status(500).json({
    requestId: req.headers['x-correlation-id'] ?? 'unknown',
    error: { code: 'internal_error', message: 'Unexpected server error' }
  });
});

export { app };
