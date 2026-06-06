import React from 'react';
import type { Flight } from '../../../shared/types/workflow.types';
import { useComparisonStore } from '../../comparison/store/comparisonSlice';
import { format } from 'date-fns';
import { Plane } from 'lucide-react';

interface FlightCardProps {
  flight: Flight;
}

export const FlightCard: React.FC<FlightCardProps> = ({ flight }) => {
  const { selectedIds, toggleSelection } = useComparisonStore();
  const isSelected = selectedIds.includes(flight.id);

  // Format currency nicely based on standard locale formats
  const formatPrice = (amount: number, currency: string) => {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDuration = (mins: number) => {
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  };

  const handleSelectFlight = () => {
    alert("Flight selection and booking services will be available in Phase 2 when backend transactional endpoints are enabled.");
  };

  return (
    <div className="flight-card">
      <div className="flight-card-body">
        <div className="flight-info-row">
          <div className="airline-section">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Plane size={16} color="var(--text-secondary)" style={{ margin: 'auto' }} />
              </div>
              <div>
                <div className="airline-name">{flight.airline}</div>
                <div className="flight-number">{flight.flightNumber}</div>
              </div>
            </div>
          </div>

          <div className="route-section">
            <div className="time-box">
              <div className="time-val">{format(flight.departureTime, 'HH:mm')}</div>
              <div className="airport-val">{flight.origin}</div>
            </div>
            
            <div className="route-connector">
              <div className="connector-line">
                <div className="connector-dot"></div>
              </div>
              <div className="duration-val">{formatDuration(flight.durationMinutes)}</div>
            </div>

            <div className="time-box">
              <div className="time-val">{format(flight.arrivalTime, 'HH:mm')}</div>
              <div className="airport-val">{flight.destination}</div>
            </div>
          </div>

          <div style={{ marginLeft: 'auto', paddingRight: '20px' }}>
            <div className="stops-val" style={{ color: flight.stops === 0 ? 'var(--color-success)' : 'var(--text-secondary)' }}>
              {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
            </div>
            {flight.refundable !== null && (
              <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                {flight.refundable ? 'Refundable' : 'Non-refundable'}
              </div>
            )}
          </div>
        </div>

        <div className="price-section">
          <div className="price-amount">{formatPrice(flight.price.amount, flight.price.currency)}</div>
          <button 
            type="button" 
            className="btn btn-outline" 
            style={{ padding: '6px 16px', fontSize: '12px', marginTop: '8px' }}
            onClick={handleSelectFlight}
          >
            Select
          </button>
        </div>
      </div>

      <div className="flight-card-footer">
        <div className="badges-row">
          {flight.badges.map((badge) => (
            <span key={badge} className={`badge-chip badge-${badge}`}>
              {badge.replace('_', ' ')}
            </span>
          ))}
          {flight.matchScore > 0 && (
            <span className="match-score-badge">
              {flight.matchScore}% Match
            </span>
          )}
        </div>

        <label className="compare-checkbox-label">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleSelection(flight.id)}
          />
          Compare
        </label>
      </div>
    </div>
  );
};
export default FlightCard;
