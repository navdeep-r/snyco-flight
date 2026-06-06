import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore } from '../shared/store/workflowStore';
import { TravelForm } from '../features/search/components/TravelForm';
import type { SearchRequest } from '../shared/types/workflow.types';
import { apiClient } from '../shared/api/client';
import { PlaneTakeoff, Info, AlertTriangle } from 'lucide-react';

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, searchRequest, sessionId, setSession, setError, transitionTo, clearSession } = useWorkflowStore();
  const [isLoading, setIsLoading] = useState(false);
  const [sessionCheckLoading, setSessionCheckLoading] = useState(true);

  // Session recovery logic on load
  useEffect(() => {
    const recoverSession = async () => {
      if (sessionId) {
        try {
          // Verify active session with backend
          const response = await apiClient.get(`/flights/status/${sessionId}`);
          const data = response.data;
          
          if (data.status === 'complete' || data.status === 'completed') {
            transitionTo('results');
            navigate('/results');
          } else if (data.status === 'pending' || data.status === 'searching' || data.status === 'polling') {
            transitionTo('polling');
            navigate('/polling');
          } else {
            // Expired or failed status
            clearSession();
          }
        } catch (err) {
          // If status returns 410 or fails, clear session
          clearSession();
        }
      }
      setSessionCheckLoading(false);
    };

    recoverSession();
  }, [sessionId, transitionTo, navigate, clearSession]);

  const handleFormSubmit = async (request: SearchRequest) => {
    setIsLoading(true);
    transitionTo('search_submitted');
    try {
      // Map frontend SearchRequest to backend ProviderSearchInput contract
      const backendPayload = {
        origin: request.origin,
        destination: request.destination,
        departureDate: request.departureDate,
        returnDate: request.returnDate || undefined,
        adults: request.passengers,
        cabinClass: request.cabinClass,
        provider: 'amadeus' // default provider used in flightsController
      };

      // POST search request to Snyco backend
      const response = await apiClient.post<{ sessionId: string }>(`/flights/search`, backendPayload);
      const newSessionId = response.data.sessionId || (response.data as any).session_id;
      
      if (newSessionId) {
        setSession(newSessionId, request);
        transitionTo('polling');
        navigate('/polling');
      } else {
        throw new Error('No session ID returned from search API.');
      }
    } catch (err: any) {
      const errorPayload = {
        category: err.category || 'SERVER',
        message: err.message || 'Failed to initiate search session. Snyco backend is unreachable.',
        recoverable: true,
        statusCode: err.statusCode,
        timestamp: new Date(),
      };
      setError(errorPayload);
      navigate('/results'); // Fallback or boundary redirect triggers route guards to /
    } finally {
      setIsLoading(false);
    }
  };

  if (sessionCheckLoading) {
    return (
      <div className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <div className="polling-progress-track" style={{ margin: '16px auto' }}>
            <div className="polling-progress-bar" style={{ width: '100%', animation: 'pulse 1.5s infinite' }}></div>
          </div>
          <p>Restoring session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '8px' }}>
            <PlaneTakeoff size={36} color="var(--color-primary)" />
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 700 }}>Snyco</h1>
          </div>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
            Simplest end-to-end flight booking automation.
          </p>
        </div>

        {state === 'error' && (
          <div className="card" style={{ borderColor: 'var(--color-danger)', backgroundColor: 'var(--color-danger-bg)', marginBottom: '24px', maxWidth: '800px', margin: '0 auto 24px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <AlertTriangle color="var(--color-danger)" size={20} style={{ flexShrink: 0 }} />
              <div>
                <h4 style={{ color: 'var(--color-danger)', fontWeight: 600, margin: '0 0 4px' }}>Search Session Failed</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                  {useWorkflowStore.getState().activeError?.message || 'Failed to initialize search session. Please check connection and try again.'}
                </p>
                <button type="button" className="btn btn-outline" style={{ border: '1px solid var(--color-danger)', color: 'var(--color-danger)', padding: '4px 12px', fontSize: '12px', marginTop: '8px' }} onClick={clearSession}>
                  Reset Form
                </button>
              </div>
            </div>
          </div>
        )}

        <TravelForm onSubmit={handleFormSubmit} defaultValues={searchRequest} isLoading={isLoading} />
        
        {/* Placeholder Coming Soon Calendar Info - Inactive MVP layout */}
        <div className="disabled-calendar-card" style={{ maxWidth: '800px', margin: '24px auto 0' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', textAlign: 'left' }}>
            <Info size={20} color="var(--text-secondary)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div className="disabled-calendar-title">Calendar Integration</div>
              <div className="disabled-calendar-msg">
                Calendar integration will be available when backend OAuth services are enabled.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SearchPage;
