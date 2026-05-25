interface AirportMetadata {
  iataCode: string;
  name: string;
  city: string;
  country: string;
}

const airportMetadata: Record<string, AirportMetadata> = {
  JFK: { iataCode: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'USA' },
  LAX: { iataCode: 'LAX', name: 'Los Angeles International Airport', city: 'Los Angeles', country: 'USA' }
};

export function getAirportMetadata(iataCode: string) {
  return airportMetadata[iataCode.toUpperCase()] ?? null;
}

export function cacheAirportMetadata(metadata: AirportMetadata) {
  airportMetadata[metadata.iataCode.toUpperCase()] = metadata;
}
