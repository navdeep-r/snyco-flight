import { FlightProvider } from './providerInterface.js';
import { amadeusProvider } from './amadeusProvider.js';
import { skyscannerProvider } from './skyscannerProvider.js';

const providers: Record<string, FlightProvider> = {
  amadeus: amadeusProvider
};

if (process.env.ENABLE_SKYSCANNER === 'true') {
  providers.skyscanner = skyscannerProvider;
}

export function getProvider(name: string) {
  return providers[name.toLowerCase()] ?? null;
}

export function listProviders() {
  return Object.keys(providers);
}
