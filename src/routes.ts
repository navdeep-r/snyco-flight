import { Router } from 'express';
import { flightsRouter } from './controllers/flightsController.js';

const router = Router();
router.use('/flights', flightsRouter);

export { router as routes };
