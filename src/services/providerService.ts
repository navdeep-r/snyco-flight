import { getProvider } from '../providers/providerRegistry.js';
import { ProviderSearchInput, ProviderSearchResult } from '../types/provider.js';
import { getCachedSearch, cacheSearchResult } from '../cache/searchCache.js';
import { getSession, saveSession } from '../cache/sessionStore.js';
import { logger } from '../utils/logger.js';
import { ProviderUnavailableError } from '../utils/errors.js';

export async function searchProviderFlights(request: ProviderSearchInput) {
  const cached = getCachedSearch(request);
  if (cached && cached.status === 'completed') {
    logger.info({ provider: request.provider, status: 'cache_hit' }, 'Returning cached search');
    return cached;
  }

  const provider = getProvider(request.provider);
  if (!provider) {
    throw new ProviderUnavailableError(request.provider, 'Provider not configured or supported');
  }

  const started = Date.now();
  const session = await provider.searchFlights(request);
  session.updatedAt = new Date().toISOString();
  saveSession(session);

  if (session.status === 'completed') {
    cacheSearchResult(request, session);
  }

  logger.info({
    provider: request.provider,
    requestId: session.sessionId,
    providerStatus: session.status,
    latencyMs: Date.now() - started
  }, 'Provider search completed');

  return session;
}

export async function pollProviderSession(sessionId: string) {
  const session = getSession(sessionId);
  if (!session) {
    return null;
  }

  if (session.status !== 'pending') {
    return session;
  }

  const provider = getProvider(session.provider);
  if (!provider) {
    throw new ProviderUnavailableError(session.provider, 'Provider not configured or supported');
  }

  const started = Date.now();
  const updated = await provider.pollResults(session);
  updated.updatedAt = new Date().toISOString();
  saveSession(updated);

  logger.info({
    provider: session.provider,
    requestId: session.sessionId,
    providerStatus: updated.status,
    latencyMs: Date.now() - started
  }, 'Provider polling completed');

  return updated;
}
