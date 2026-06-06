import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WorkflowState, SearchRequest, WorkflowError } from '../types/workflow.types';

interface WorkflowStore {
  state: WorkflowState;
  sessionId: string | null;
  searchRequest: SearchRequest | null;
  createdAt: number | null;
  activeError: WorkflowError | null;
  
  // Actions
  transitionTo: (nextState: WorkflowState) => void;
  setSession: (sessionId: string, searchRequest: SearchRequest) => void;
  setError: (error: WorkflowError) => void;
  clearSession: () => void;
  resetToIdle: () => void;
}

export const useWorkflowStore = create<WorkflowStore>()(
  persist(
    (set) => ({
      state: 'idle',
      sessionId: null,
      searchRequest: null,
      createdAt: null,
      activeError: null,

      transitionTo: (nextState) =>
        set(() => {
          // Add basic state machine guards
          // For example, cannot exit error to anything other than idle or previous state
          return { state: nextState };
        }),

      setSession: (sessionId, searchRequest) =>
        set({
          sessionId,
          searchRequest,
          createdAt: Date.now(),
          state: 'session_created',
        }),

      setError: (error) =>
        set({
          activeError: error,
          state: 'error',
        }),

      clearSession: () =>
        set({
          sessionId: null,
          searchRequest: null,
          createdAt: null,
          activeError: null,
          state: 'idle',
        }),

      resetToIdle: () =>
        set({
          state: 'idle',
          activeError: null,
        }),
    }),
    {
      name: 'snyco-workflow-session',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        state: state.state,
        sessionId: state.sessionId,
        searchRequest: state.searchRequest,
        createdAt: state.createdAt,
        activeError: state.activeError,
      }),
    }
  )
);
