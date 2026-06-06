import { create } from 'zustand';
import type { Flight } from '../../../shared/types/workflow.types';

export interface FilterState {
  maxPrice: number | null;
  maxStops: number | null; // null represents 'Any'
  selectedAirlines: string[];
}

export type SortType = 'best_match' | 'price' | 'duration' | 'departure_time';

interface ResultsStore {
  flights: Flight[];
  sortBy: SortType;
  filters: FilterState;
  
  // Actions
  setFlights: (flights: Flight[]) => void;
  setSortBy: (sort: SortType) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
  
  // Derived state selector helpers
  getFilteredAndSortedFlights: () => Flight[];
}

const initialFilters: FilterState = {
  maxPrice: null,
  maxStops: null,
  selectedAirlines: [],
};

export const useResultsStore = create<ResultsStore>((set, get) => ({
  flights: [],
  sortBy: 'best_match',
  filters: initialFilters,

  setFlights: (flights) => set({ flights }),
  setSortBy: (sortBy) => set({ sortBy }),
  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),
  clearFilters: () => set({ filters: initialFilters }),

  getFilteredAndSortedFlights: () => {
    const { flights, sortBy, filters } = get();
    
    // 1. Filter
    let result = [...flights];
    
    if (filters.maxPrice !== null) {
      result = result.filter((f) => f.price.amount <= (filters.maxPrice as number));
    }
    
    if (filters.maxStops !== null) {
      result = result.filter((f) => f.stops <= (filters.maxStops as number));
    }
    
    if (filters.selectedAirlines.length > 0) {
      result = result.filter((f) => filters.selectedAirlines.includes(f.airline));
    }
    
    // 2. Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price.amount - b.price.amount;
        case 'duration':
          return a.durationMinutes - b.durationMinutes;
        case 'departure_time':
          return a.departureTime.getTime() - b.departureTime.getTime();
        case 'best_match':
        default:
          return b.matchScore - a.matchScore; // Higher score is better match
      }
    });
    
    return result;
  },
}));
