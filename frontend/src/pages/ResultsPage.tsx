import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore } from '../shared/store/workflowStore';
import { useResultsStore } from '../features/results/store/resultsSlice';
import type { SortType } from '../features/results/store/resultsSlice';
import { FlightCard } from '../features/results/components/FlightCard';
import { ComparisonTable } from '../features/comparison/components/ComparisonTable';
import { ArrowLeft, SlidersHorizontal, RefreshCw, AlertCircle } from 'lucide-react';

export const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { searchRequest, state, clearSession } = useWorkflowStore();
  const {
    filters,
    sortBy,
    setSortBy,
    setFilters,
    clearFilters,
    getFilteredAndSortedFlights,
    flights,
  } = useResultsStore();

  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Derive unique airlines in the result set for filter rendering
  const uniqueAirlines = useMemo(() => {
    const set = new Set<string>();
    flights.forEach((f) => set.add(f.airline));
    return Array.from(set).sort();
  }, [flights]);

  // Derive maximum price in result set for slider upper limit
  const maxFlightPrice = useMemo(() => {
    if (flights.length === 0) return 100000;
    return Math.max(...flights.map((f) => f.price.amount));
  }, [flights]);

  // Apply filters and sorting
  const filteredFlights = getFilteredAndSortedFlights();
  const paginatedFlights = filteredFlights.slice(0, page * itemsPerPage);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as SortType);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setFilters({ maxPrice: val });
  };

  const handleStopsChange = (stops: number | null) => {
    setFilters({ maxStops: stops });
  };

  const handleAirlineToggle = (airline: string) => {
    const nextAirlines = filters.selectedAirlines.includes(airline)
      ? filters.selectedAirlines.filter((a) => a !== airline)
      : [...filters.selectedAirlines, airline];
    setFilters({ selectedAirlines: nextAirlines });
  };

  const handleNewSearch = () => {
    clearSession();
    navigate('/');
  };

  // Format date helper
  const formatDateString = (dateStr: string | null) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (state === 'empty' || flights.length === 0) {
    return (
      <div className="main-content">
        <div className="container" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <AlertCircle size={48} color="var(--text-tertiary)" style={{ marginBottom: '16px' }} />
          <h2>No Flights Found</h2>
          <p style={{ marginBottom: '24px' }}>
            We couldn't find any flights matching your criteria. This might be because no flights are currently operated on this route or the provider database returned empty results.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleNewSearch}>
            Start New Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        {/* Top Info Bar */}
        <div className="card" style={{ padding: '16px 24px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--color-primary)' }}
                  onClick={handleNewSearch}
                >
                  <ArrowLeft size={18} />
                </button>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                  {searchRequest?.origin} to {searchRequest?.destination}
                </h3>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginLeft: '26px', marginTop: '4px' }}>
                {formatDateString(searchRequest?.departureDate || null)}
                {searchRequest?.returnDate && ` — ${formatDateString(searchRequest?.returnDate)}`}
                {` · ${searchRequest?.passengers} Passenger${searchRequest?.passengers && searchRequest.passengers > 1 ? 's' : ''} · ${searchRequest?.cabinClass.replace('_', ' ')}`}
              </div>
            </div>
            <button type="button" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '13px' }} onClick={handleNewSearch}>
              <RefreshCw size={14} /> Modify Search
            </button>
          </div>
        </div>

        {/* Results layout */}
        <div className="results-layout">
          {/* Filters Side panel */}
          <aside className="filter-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}>
                <SlidersHorizontal size={16} /> Filters
              </span>
              {(filters.maxPrice !== null || filters.maxStops !== null || filters.selectedAirlines.length > 0) && (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 500 }}
                  onClick={clearFilters}
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Price Filter */}
            <div className="filter-section">
              <div className="filter-title">Max Price</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span>Min: ₹0</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Max: {filters.maxPrice !== null ? `₹${filters.maxPrice.toLocaleString('en-IN')}` : 'Any'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={maxFlightPrice}
                value={filters.maxPrice !== null ? filters.maxPrice : maxFlightPrice}
                onChange={handlePriceChange}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            {/* Stops Filter */}
            <div className="filter-section">
              <div className="filter-title">Stops</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn ${filters.maxStops === null ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '4px' }}
                  onClick={() => handleStopsChange(null)}
                >
                  Any
                </button>
                <button
                  type="button"
                  className={`btn ${filters.maxStops === 0 ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '4px' }}
                  onClick={() => handleStopsChange(0)}
                >
                  Non-stop
                </button>
                <button
                  type="button"
                  className={`btn ${filters.maxStops === 1 ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '4px' }}
                  onClick={() => handleStopsChange(1)}
                >
                  ≤ 1 stop
                </button>
              </div>
            </div>

            {/* Airlines Filter */}
            {uniqueAirlines.length > 0 && (
              <div className="filter-section">
                <div className="filter-title">Airlines</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                  {uniqueAirlines.map((airline) => (
                    <label key={airline} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={filters.selectedAirlines.includes(airline)}
                        onChange={() => handleAirlineToggle(airline)}
                      />
                      {airline}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Results Main Section */}
          <main>
            <div className="results-header">
              <div className="results-count">
                {filteredFlights.length} of {flights.length} flights matching filters
              </div>
              <div className="sort-container">
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Sort by:</span>
                <select className="sort-select" value={sortBy} onChange={handleSortChange}>
                  <option value="best_match">Best Match</option>
                  <option value="price">Price (lowest first)</option>
                  <option value="duration">Duration (shortest first)</option>
                  <option value="departure_time">Departure (earliest first)</option>
                </select>
              </div>
            </div>

            {filteredFlights.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>No flights match your filter selection.</p>
                <button type="button" className="btn btn-outline" onClick={clearFilters}>
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="flight-list">
                {paginatedFlights.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}

                {filteredFlights.length > paginatedFlights.length && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ margin: '16px auto 0', width: 'fit-content' }}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Show more results
                  </button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
      
      {/* Comparison Drawer */}
      <ComparisonTable />
    </div>
  );
};
export default ResultsPage;
