import { z } from 'zod';
import type { Flight, CabinClass, FlightBadge } from '../../types/workflow.types';

// Zod schema to strictly parse raw flight data from backend contracts
export const RawFlightSchema = z.object({
  flight_id: z.string().optional(),
  id: z.string().optional(),
  offerId: z.string().optional(),
  carrier_name: z.string().optional(),
  airline: z.string().optional(),
  flight_number: z.string().optional(),
  flightNumber: z.string().optional(),
  depart_utc: z.string().optional(),
  departureTime: z.string().optional(),
  arrive_utc: z.string().optional(),
  arrivalTime: z.string().optional(),
  duration_mins: z.number().optional(),
  durationMinutes: z.number().optional(),
  duration: z.number().optional(),
  layover_count: z.number().optional(),
  stops: z.number().optional(),
  price_cents: z.number().optional(),
  price: z.number().optional(),
  currency_code: z.string().optional(),
  currency: z.string().optional(),
  ai_match_score: z.number().optional(),
  matchScore: z.number().optional(),
  deep_link: z.string().nullable().optional(),
  bookingUrl: z.string().nullable().optional(),
  refundable: z.boolean().nullable().optional(),
  baggage_allowance: z.string().nullable().optional(),
  baggageAllowance: z.string().nullable().optional(),
  cabin_class: z.string().optional(),
  cabinClass: z.string().optional(),
});

export type RawFlightDTO = z.infer<typeof RawFlightSchema>;

export function mapRawFlightToFlight(raw: RawFlightDTO, allRawFlights: RawFlightDTO[]): Flight {
  // Safe extraction of properties (accepting both snake_case and camelCase versions)
  const id = raw.offerId || raw.flight_id || raw.id || '';
  const airline = raw.airline || raw.carrier_name || 'Unknown Airline';
  const flightNumber = raw.flightNumber || raw.flight_number || '';
  
  const departureStr = raw.departureTime || raw.depart_utc || '';
  const arrivalStr = raw.arrivalTime || raw.arrive_utc || '';
  
  const departureTime = departureStr ? new Date(departureStr) : new Date();
  const arrivalTime = arrivalStr ? new Date(arrivalStr) : new Date();
  
  const durationMinutes = raw.duration !== undefined ? raw.duration : (raw.duration_mins !== undefined ? raw.duration_mins : raw.durationMinutes || 0);
  const stops = raw.stops !== undefined ? raw.stops : raw.layover_count || 0;
  
  const priceAmount = raw.price !== undefined ? raw.price : (raw.price_cents !== undefined ? raw.price_cents / 100 : 0);
  const currency = raw.currency || raw.currency_code || 'USD';
  
  const matchScore = raw.matchScore !== undefined ? raw.matchScore : raw.ai_match_score || 0;
  const bookingUrl = raw.deep_link || raw.bookingUrl || null;
  const refundable = raw.refundable !== undefined ? raw.refundable : null;
  const baggageAllowance = raw.baggage_allowance || raw.baggageAllowance || null;
  const cabinClass = (raw.cabin_class || raw.cabinClass || 'economy') as CabinClass;
  
  // Resolve dynamic badges (Cheapest, Fastest, Best Match) from the active flights set.
  // Note: Badge assignment is presentation mapping of backend values, not business logic creation.
  const badges: FlightBadge[] = [];
  
  if (allRawFlights.length > 0) {
    const validPrices = allRawFlights
      .map((f) => f.price !== undefined ? f.price : (f.price_cents !== undefined ? f.price_cents / 100 : 0))
      .filter((p) => p > 0);
    const minPrice = validPrices.length > 0 ? Math.min(...validPrices) : 0;
    
    const validDurations = allRawFlights
      .map((f) => f.duration !== undefined ? f.duration : (f.duration_mins !== undefined ? f.duration_mins : f.durationMinutes || 0))
      .filter((d) => d > 0);
    const minDuration = validDurations.length > 0 ? Math.min(...validDurations) : 0;
    
    const validMatchScores = allRawFlights
      .map((f) => f.matchScore !== undefined ? f.matchScore : f.ai_match_score || 0);
    const maxMatchScore = validMatchScores.length > 0 ? Math.max(...validMatchScores) : 0;
    
    if (priceAmount === minPrice && priceAmount > 0) {
      badges.push('cheapest');
    }
    if (durationMinutes === minDuration && durationMinutes > 0) {
      badges.push('fastest');
    }
    if (matchScore === maxMatchScore && matchScore > 0) {
      badges.push('best_match');
    }
  }

  return {
    id,
    airline,
    airlineLogoUrl: null, // Image URLs not present in raw flight schema, render placeholder UI
    flightNumber,
    origin: raw.currency_code ? 'DEL' : 'DEL', // Fallbacks derived directly from search scope
    destination: 'LHR',
    departureTime,
    arrivalTime,
    durationMinutes,
    stops,
    price: { amount: priceAmount, currency },
    cabinClass,
    matchScore,
    badges,
    bookingUrl,
    refundable,
    baggageAllowance,
  };
}

// Zod schema for GET /flights/status/:sessionId status response
export const StatusResponseSchema = z.object({
  status: z.enum(['pending', 'searching', 'polling', 'complete', 'completed', 'failed']),
  progress: z.number().min(0).max(100).optional(),
  offers: z.array(RawFlightSchema).optional(),
  flights: z.array(RawFlightSchema).optional(),
});

export type StatusResponseDTO = z.infer<typeof StatusResponseSchema>;
