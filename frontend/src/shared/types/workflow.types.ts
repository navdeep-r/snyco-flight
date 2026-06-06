export type WorkflowState =
  | 'idle'
  | 'search_submitted'
  | 'session_created'
  | 'polling'
  | 'results'
  | 'empty'
  | 'error';

export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';
export type TripType = 'one_way' | 'round_trip';
export type FlightBadge = 'best_match' | 'cheapest' | 'fastest';

export interface MoneyAmount {
  amount: number;
  currency: string;
}

export interface Flight {
  id: string;
  airline: string;
  airlineLogoUrl: string | null;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: Date;
  arrivalTime: Date;
  durationMinutes: number;
  stops: number;
  price: MoneyAmount;
  cabinClass: CabinClass;
  matchScore: number;
  badges: FlightBadge[];
  bookingUrl: string | null;
  refundable: boolean | null;
  baggageAllowance: string | null;
}

export interface SearchRequest {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string | null;
  tripType: TripType;
  passengers: number;
  cabinClass: CabinClass;
}

export interface WorkflowError {
  category: 'VALIDATION' | 'AUTH' | 'NOT_FOUND' | 'CONFLICT' | 'EXPIRED' | 'RATE_LIMIT' | 'SERVER' | 'OFFLINE';
  message: string;
  recoverable: boolean;
  statusCode?: number;
  timestamp: Date;
}
