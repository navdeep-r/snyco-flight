import React from 'react';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import { useWorkflowStore } from '../shared/store/workflowStore';
import { useComparisonStore } from '../features/comparison/store/comparisonSlice';
import { lazy, Suspense } from 'react';

const SearchPage = lazy(() => import('../pages/SearchPage'));
const PollingPage = lazy(() => import('../pages/PollingPage'));
const ResultsPage = lazy(() => import('../pages/ResultsPage'));
const ComparisonPage = lazy(() => import('../pages/ComparisonPage'));

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={
    <div className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
        <p>Loading page...</p>
      </div>
    </div>
  }>
    <Component />
  </Suspense>
);

// Route Guard to verify session exists before polling or displaying results
const SessionGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const sessionId = useWorkflowStore((state) => state.sessionId);
  
  if (!sessionId) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

// Route Guard to verify comparison selection matches constraints
const ComparisonGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const selectedIds = useComparisonStore((state) => state.selectedIds);
  
  if (selectedIds.length < 2) {
    return <Navigate to="/results" replace />;
  }
  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: withSuspense(SearchPage),
  },
  {
    path: '/polling',
    element: (
      <SessionGuard>
        {withSuspense(PollingPage)}
      </SessionGuard>
    ),
  },
  {
    path: '/results',
    element: (
      <SessionGuard>
        {withSuspense(ResultsPage)}
      </SessionGuard>
    ),
  },
  {
    path: '/compare',
    element: (
      <ComparisonGuard>
        {withSuspense(ComparisonPage)}
      </ComparisonGuard>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
