import { ProviderSearchResult, ProviderSearchInput } from '../types/provider.js';

const cache: Record<string, ProviderSearchResult> = {};

function getCacheKey(input: ProviderSearchInput) {
  return `${input.provider}:${input.origin}:${input.destination}:${input.departureDate}:${input.returnDate ?? ''}:${input.adults}:${input.cabinClass ?? ''}`;
}

export function getCachedSearch(input: ProviderSearchInput) {
  return cache[getCacheKey(input)] ?? null;
}

export function cacheSearchResult(input: ProviderSearchInput, result: ProviderSearchResult) {
  cache[getCacheKey(input)] = result;
}
