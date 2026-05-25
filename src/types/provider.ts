export type ProviderSearchStatus = 'pending' | 'completed' | 'failed';

export interface ProviderSearchInput {
  provider: string;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  cabinClass?: string;
  maxResults?: number;
}

export interface BookingRedirect {
  type: 'deep-link' | 'redirect' | 'none';
  url?: string;
  metadata?: Record<string, unknown>;
}

export interface NormalizedFlightOffer {
  provider: string;
  offerId: string;
  airline: string;
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  stops: number;
  price: number;
  currency: string;
  bookingRedirect: BookingRedirect;
}

export interface ProviderSearchResult {
  sessionId: string;
  provider: string;
  status: ProviderSearchStatus;
  pollingSupported: boolean;
  offers: NormalizedFlightOffer[];
  createdAt: string;
  updatedAt: string;
  errorCode?: string;
  errorMessage?: string;
  rawPayload?: unknown;
}
