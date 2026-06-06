import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useComparisonStore } from '../features/comparison/store/comparisonSlice';
import { useResultsStore } from '../features/results/store/resultsSlice';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';

export const ComparisonPage: React.FC = () => {
  const navigate = useNavigate();
  const { selectedIds, toggleSelection } = useComparisonStore();
  const flights = useResultsStore((state) => state.flights);

  // Filter selected flights
  const selectedFlights = flights.filter((f) => selectedIds.includes(f.id));

  const handleBack = () => {
    navigate('/results');
  };

  const handleSelectFlight = () => {
    alert("Flight selection and booking services will be available in Phase 2 when backend transactional endpoints are enabled.");
  };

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

  return (
    <div className="main-content">
      <div className="container">
        {/* Back Link */}
        <div style={{ marginBottom: '24px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px' }}
            onClick={handleBack}
          >
            <ArrowLeft size={16} /> Back to Results
          </button>
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px' }}>Compare Flight Options</h1>

        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '16px 24px', width: '200px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 600, fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  Features
                </th>
                {selectedFlights.map((flight) => (
                  <th key={flight.id} style={{ padding: '16px 24px', backgroundColor: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)', minWidth: '200px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: '15px' }}>{flight.airline}</span>
                      <button
                        type="button"
                        style={{ color: 'var(--color-danger)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 500 }}
                        onClick={() => toggleSelection(flight.id)}
                      >
                        Remove
                      </button>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{flight.flightNumber}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Row: Price */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Price</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '18px', fontWeight: 600, color: 'var(--color-success)' }}>
                    {formatPrice(flight.price.amount, flight.price.currency)}
                  </td>
                ))}
              </tr>

              {/* Row: Duration */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Duration</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '14px' }}>
                    {formatDuration(flight.durationMinutes)}
                  </td>
                ))}
              </tr>

              {/* Row: Stops */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Stops</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '14px' }}>
                    {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                  </td>
                ))}
              </tr>

              {/* Row: Departure */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Departure</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '14px' }}>
                    <strong>{format(flight.departureTime, 'HH:mm')}</strong> · {flight.origin}
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{format(flight.departureTime, 'MMM d, yyyy')}</div>
                  </td>
                ))}
              </tr>

              {/* Row: Arrival */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Arrival</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '14px' }}>
                    <strong>{format(flight.arrivalTime, 'HH:mm')}</strong> · {flight.destination}
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{format(flight.arrivalTime, 'MMM d, yyyy')}</div>
                  </td>
                ))}
              </tr>

              {/* Row: Match Score */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Match Score</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '14px', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {flight.matchScore}% Match
                  </td>
                ))}
              </tr>

              {/* Row: Cabin Class */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Cabin Class</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '14px', textTransform: 'capitalize' }}>
                    {flight.cabinClass.replace('_', ' ')}
                  </td>
                ))}
              </tr>

              {/* Row: Refundability (Phase 2) */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Refundability</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {flight.refundable !== null ? (flight.refundable ? 'Yes' : 'No') : 'Phase 2 Endpoint Dependent'}
                  </td>
                ))}
              </tr>

              {/* Row: Baggage Allowance (Phase 2) */}
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)', fontWeight: 500, fontSize: '13px', color: 'var(--text-secondary)' }}>Baggage Allowance</td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {flight.baggageAllowance || 'Phase 2 Endpoint Dependent'}
                  </td>
                ))}
              </tr>

              {/* Row: Action Buttons */}
              <tr>
                <td style={{ padding: '16px 24px', backgroundColor: 'var(--bg-tertiary)' }}></td>
                {selectedFlights.map((flight) => (
                  <td key={flight.id} style={{ padding: '16px 24px', borderLeft: '1px solid var(--border-color)' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '10px' }}
                      onClick={handleSelectFlight}
                    >
                      Select Flight
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default ComparisonPage;
