import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore } from '../shared/store/workflowStore';
import { useResultsStore } from '../features/results/store/resultsSlice';
import { apiClient } from '../shared/api/client';
import { mapRawFlightToFlight } from '../shared/api/dto/flight.mapper';
import type { StatusResponseDTO } from '../shared/api/dto/flight.mapper';
import { Loader2 } from 'lucide-react';

export const PollingPage: React.FC = () => {
  const navigate = useNavigate();
  const { sessionId, transitionTo, setError, clearSession } = useWorkflowStore();
  const setFlights = useResultsStore((state) => state.setFlights);

  const [progress, setProgress] = useState(10);
  const [elapsed, setElapsed] = useState(0);
  const [message, setMessage] = useState('Finding flights...');
  const [submessage, setSubmessage] = useState('Initiating search session...');

  const intervalRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  // Update progress message based on time thresholds
  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= 10) {
          setMessage('Almost there...');
          setSubmessage('Comparing all available airline options...');
        } else if (next >= 5) {
          setMessage('Comparing options...');
          setSubmessage('Deduplicating best flight lists...');
        } else {
          setMessage('Finding flights...');
          setSubmessage('Requesting routing options from providers...');
        }
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Poll status from Snyco API
  useEffect(() => {
    if (!sessionId) {
      navigate('/');
      return;
    }

    const checkStatus = async () => {
      try {
        const response = await apiClient.get<StatusResponseDTO>(`/flights/status/${sessionId}`);
        const data = response.data;

        // Update progress percentage dynamically if returned, otherwise increment dummy visual progress
        if (data.progress !== undefined) {
          setProgress(data.progress);
        } else {
          setProgress((prev) => Math.min(prev + 15, 95));
        }

        const isComplete = data.status === 'complete' || data.status === 'completed';
        const isFailed = data.status === 'failed';

        if (isComplete) {
          const rawFlights = data.offers || data.flights || [];
          const mappedFlights = rawFlights.map((raw) => mapRawFlightToFlight(raw, rawFlights));
          
          setFlights(mappedFlights);
          
          if (mappedFlights.length > 0) {
            transitionTo('results');
          } else {
            transitionTo('empty');
          }
          navigate('/results');
        } else if (isFailed) {
          throw new Error('The Snyco backend reported a search failure status.');
        }
      } catch (err: any) {
        // Clear interval immediately on failure
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (timerRef.current) clearInterval(timerRef.current);

        const errorPayload = {
          category: err.category || 'SERVER',
          message: err.message || 'The search status query failed or backend became unreachable.',
          recoverable: true,
          statusCode: err.statusCode,
          timestamp: new Date(),
        };
        setError(errorPayload);
        navigate('/');
      }
    };

    // Initial check
    checkStatus();

    // Setup polling every 3 seconds
    intervalRef.current = window.setInterval(checkStatus, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [sessionId, navigate, transitionTo, setError, setFlights]);

  const handleCancel = () => {
    clearSession();
    navigate('/');
  };

  return (
    <div className="main-content">
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
        <div className="card polling-container" style={{ width: '100%', maxWidth: '500px' }}>
          <Loader2 className="animate-spin" size={48} color="var(--color-primary)" style={{ animation: 'spin 1.5s linear infinite' }} />
          
          <div className="polling-progress-track">
            <div className="polling-progress-bar" style={{ width: `${progress}%` }}></div>
          </div>

          <div className="polling-message">{message}</div>
          <div className="polling-submessage">{submessage}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '8px' }}>
            Elapsed: {elapsed}s · Session: {sessionId?.slice(0, 8)}...
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginTop: '32px', padding: '8px 24px', fontSize: '13px' }}
            onClick={handleCancel}
          >
            Cancel Search
          </button>
        </div>
      </div>
    </div>
  );
};
export default PollingPage;
