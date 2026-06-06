import React from 'react';
import { useComparisonStore } from '../store/comparisonSlice';
import { useResultsStore } from '../../results/store/resultsSlice';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';

export const ComparisonTable: React.FC = () => {
  const navigate = useNavigate();
  const { selectedIds, isOpen, toggleSelection, clearSelection } = useComparisonStore();
  const flights = useResultsStore((state) => state.flights);

  // Filter selected flights
  const selectedFlights = flights.filter((f) => selectedIds.includes(f.id));

  if (!isOpen || selectedFlights.length === 0) {
    return null;
  }

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDuration = (mins: number) => {
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  };

  const handleCompareFull = () => {
    navigate('/compare');
  };

  return (
    <div className={`comparison-drawer ${isOpen ? 'open' : ''}`}>
      <div className="comparison-header">
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Compare Flights ({selectedFlights.length} of 3)</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Side-by-side comparison of your selected options</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={clearSelection}>
            Clear all
          </button>
          {selectedFlights.length >= 2 && (
            <button type="button" className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '12px' }} onClick={handleCompareFull}>
              Compare Full <ArrowRight size={14} />
            </button>
          )}
          <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => useComparisonStore.setState({ isOpen: false })}>
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="comparison-grid">
        {selectedFlights.map((flight) => (
          <div key={flight.id} className="comparison-column" style={{ position: 'relative' }}>
            <button
              type="button"
              style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              onClick={() => toggleSelection(flight.id)}
            >
              <X size={16} />
            </button>
            
            <div className="comparison-row-item">
              <span className="comparison-row-label">Airline</span>
              <span className="comparison-row-value" style={{ fontWeight: 600 }}>{flight.airline} ({flight.flightNumber})</span>
            </div>

            <div className="comparison-row-item">
              <span className="comparison-row-label">Price</span>
              <span className="comparison-row-value" style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                {formatPrice(flight.price.amount, flight.price.currency)}
              </span>
            </div>

            <div className="comparison-row-item">
              <span className="comparison-row-label">Duration</span>
              <span className="comparison-row-value">{formatDuration(flight.durationMinutes)}</span>
            </div>

            <div className="comparison-row-item">
              <span className="comparison-row-label">Stops</span>
              <span className="comparison-row-value">
                {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
              </span>
            </div>

            <div className="comparison-row-item">
              <span className="comparison-row-label">Match Score</span>
              <span className="comparison-row-value" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                {flight.matchScore}% Match
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default ComparisonTable;
