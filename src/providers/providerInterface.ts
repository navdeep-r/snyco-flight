import { ProviderSearchInput, ProviderSearchResult } from '../types/provider.js';

export interface FlightProvider {
  name: string;
  supportsPolling: boolean;
  searchFlights(request: ProviderSearchInput): Promise<ProviderSearchResult>;
  pollResults(session: ProviderSearchResult): Promise<ProviderSearchResult>;
  normalizeResults(rawPayload: unknown): Promise<ProviderSearchResult> | ProviderSearchResult;
}
