import { FlightProvider } from './providerInterface.js';
import { ProviderSearchInput, ProviderSearchResult } from '../types/provider.js';

export const skyscannerProvider: FlightProvider = {
  name: 'skyscanner',
  supportsPolling: true,

  async searchFlights(request: ProviderSearchInput) {
    const sessionId = `skyscanner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      sessionId,
      provider: this.name,
      status: 'pending',
      pollingSupported: true,
      offers: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rawPayload: { warning: 'Skyscanner is configured as a future provider and does not yet return live results.' }
    };
  },

  async pollResults(session: ProviderSearchResult) {
    return {
      ...session,
      status: 'failed',
      updatedAt: new Date().toISOString(),
      errorCode: 'polling_not_available',
      errorMessage: 'Skyscanner is not enabled for actual polling in this deployment yet.',
      offers: []
    };
  },

  normalizeResults(rawPayload: unknown) {
    return {
      sessionId: `skyscanner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      provider: this.name,
      status: 'failed',
      pollingSupported: true,
      offers: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      errorCode: 'unsupported_provider',
      errorMessage: 'Skyscanner normalization is not implemented as a future provider stub.',
      rawPayload
    };
  }
};
