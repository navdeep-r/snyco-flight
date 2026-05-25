import axios, { AxiosError } from 'axios';
import { FlightProvider } from './providerInterface.js';
import { ProviderSearchInput, ProviderSearchResult, NormalizedFlightOffer, BookingRedirect } from '../types/provider.js';
import { retryWithBackoff } from '../utils/retry.js';
import { getCachedToken, cacheToken, invalidateToken } from '../cache/tokenCache.js';
import { getAirportMetadata } from '../cache/airportMetadataCache.js';
import { ProviderRateLimitError, ProviderUnavailableError, TokenRefreshError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

const BASE_URLS = {
  test: 'https://test.api.amadeus.com',
  production: 'https://api.amadeus.com'
};

interface AmadeusTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

function getBaseUrl() {
  return BASE_URLS[process.env.AMADEUS_ENV === 'production' ? 'production' : 'test'];
}

function buildSearchPayload(request: ProviderSearchInput) {
  return {
    originLocationCode: request.origin,
    destinationLocationCode: request.destination,
    departureDate: request.departureDate,
    adults: request.adults,
    travelClass: request.cabinClass?.toUpperCase() ?? 'ECONOMY',
    max: request.maxResults ?? 5,
    ...(request.returnDate ? { returnDate: request.returnDate } : {})
  };
}

function normalizeOffer(offer: any): NormalizedFlightOffer {
  const segments = offer.itineraries?.flatMap((itinerary: any) => itinerary.segments ?? []) ?? [];
  const firstSegment = segments[0] ?? {};
  const lastSegment = segments[segments.length - 1] ?? {};

  const originAirport = getAirportMetadata(firstSegment.departure?.iataCode ?? '');
  const destinationAirport = getAirportMetadata(lastSegment.arrival?.iataCode ?? '');

  const price = Number(offer.price?.total ?? 0);
  const currency = offer.price?.currency ?? 'USD';
  const link = offer.deeplink ?? offer.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.deepLink;

  const bookingRedirect: BookingRedirect = link
    ? { type: 'deep-link', url: link }
    : {
        type: 'redirect',
        metadata: {
          providerOfferId: offer.id,
          provider: 'amadeus',
          origin: originAirport?.iataCode ?? firstSegment.departure?.iataCode,
          destination: destinationAirport?.iataCode ?? lastSegment.arrival?.iataCode
        }
      };

  return {
    provider: 'amadeus',
    offerId: offer.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    airline: firstSegment.carrierCode ?? 'UNKNOWN',
    flightNumber: `${firstSegment.carrierCode ?? 'XX'}${firstSegment.number ?? ''}`,
    departureTime: firstSegment.departure?.at ?? '',
    arrivalTime: lastSegment.arrival?.at ?? '',
    duration: Number(offer.itineraries?.reduce((sum: number, itinerary: any) => {
      const duration = itinerary.duration?.match(/PT(\d+)H(\d+)?M?/) ?? [];
      return sum + (Number(duration[1] ?? 0) * 60 + Number(duration[2] ?? 0));
    }, 0)) || 0,
    stops: Math.max((segments.length ?? 1) - 1, 0),
    price,
    currency,
    bookingRedirect
  };
}

async function requestWithRetry(requestConfig: any, refreshOnUnauthorized = true) {
  const provider = 'amadeus';
  const token = await getAccessToken();
  try {
    return await retryWithBackoff(async () => axios(requestConfig(token)));
  } catch (error) {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;

    if (status === 401 && refreshOnUnauthorized) {
      invalidateToken(provider);
      const refreshedToken = await getAccessToken();
      return requestWithRetry(requestConfig, false);
    }

    if (status === 429) {
      throw new ProviderRateLimitError(provider, 'Rate limit reached');
    }

    if (status && status >= 500) {
      throw new ProviderUnavailableError(provider, 'Provider service error');
    }

    throw error;
  }
}

async function getAccessToken() {
  const cached = getCachedToken('amadeus');
  if (cached) {
    return cached;
  }

  const clientId = process.env.AMADEUS_CLIENT_ID;
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new ProviderUnavailableError('amadeus', 'Missing Amadeus credentials');
  }

  const url = `${getBaseUrl()}/v1/security/oauth2/token`;
  const response = await axios.post<AmadeusTokenResponse>(url, new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret
  }).toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 8000
  });

  cacheToken('amadeus', response.data.access_token, response.data.expires_in - 30);
  return response.data.access_token;
}

async function fetchFlightOffers(payload: Record<string, unknown>) {
  const url = `${getBaseUrl()}/v2/shopping/flight-offers`;
  logger.debug({ provider: 'amadeus', requestPayload: payload }, 'Amadeus flight search request');

  const response = await requestWithRetry((token: string) => ({
    method: 'get',
    url,
    headers: { Authorization: `Bearer ${token}` },
    params: payload,
    timeout: 12000
  }));

  logger.info({ provider: 'amadeus', statusCode: response.status }, 'Amadeus search response');
  return response.data;
}

async function priceFlightOffer(offer: unknown) {
  const url = `${getBaseUrl()}/v1/shopping/flight-offers/pricing`;
  logger.debug({ provider: 'amadeus' }, 'Amadeus pricing request');

  const response = await requestWithRetry((token: string) => ({
    method: 'post',
    url,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    data: { data: [offer] },
    timeout: 12000
  }));

  return response.data;
}

export const amadeusProvider: FlightProvider = {
  name: 'amadeus',
  supportsPolling: false,

  async searchFlights(request: ProviderSearchInput) {
    const started = Date.now();
    const raw = await fetchFlightOffers(buildSearchPayload(request));
    const data = Array.isArray(raw?.data) ? raw.data : [];

    if (!data.length) {
      return {
        sessionId: `amadeus-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        provider: 'amadeus',
        status: 'completed',
        pollingSupported: false,
        offers: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        rawPayload: raw
      };
    }

    const pricedOffers = await Promise.all(
      data.slice(0, request.maxResults ?? 5).map(async (offer: any) => {
        try {
          const pricing = await priceFlightOffer(offer);
          return normalizeOffer(pricing?.data?.[0] ?? offer);
        } catch (error) {
          logger.warn({ provider: 'amadeus', offerId: offer.id }, 'Pricing failed for offer');
          return null;
        }
      })
    );

    const offers = pricedOffers.filter((item): item is NormalizedFlightOffer => item !== null);
    const result: ProviderSearchResult = {
      sessionId: `amadeus-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      provider: 'amadeus',
      status: 'completed',
      pollingSupported: false,
      offers,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rawPayload: raw
    };

    logger.info({
      provider: 'amadeus',
      providerStatus: result.status,
      latencyMs: Date.now() - started,
      resultCount: offers.length
    }, 'Amadeus search completed');

    return result;
  },

  async pollResults(session: ProviderSearchResult) {
    return session;
  },

  normalizeResults(rawPayload: unknown) {
    if (!rawPayload || typeof rawPayload !== 'object') {
      return {
        sessionId: `amadeus-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        provider: 'amadeus',
        status: 'failed',
        pollingSupported: false,
        offers: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        errorCode: 'malformed_payload',
        errorMessage: 'Unable to normalize malformed Amadeus payload',
        rawPayload
      };
    }

    const offers = Array.isArray((rawPayload as any).data)
      ? (rawPayload as any).data.map((offer: any) => normalizeOffer(offer))
      : [];

    return {
      sessionId: `amadeus-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      provider: 'amadeus',
      status: 'completed',
      pollingSupported: false,
      offers,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rawPayload
    };
  }
};
