import React, { createContext, useContext, useReducer, ReactNode, useCallback } from 'react';
import { Session, CreateSessionResponse } from '@/types';
import { apiService } from '@/services/api';

// Session state interface
interface SessionState {
  currentSession: Session | null;
  isLoading: boolean;
  error: string | null;
  isCreating: boolean;
}

// Action types
type SessionAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_SESSION'; payload: Session | null }
  | { type: 'SET_CREATING'; payload: boolean }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESET_SESSION' };

// Initial state
const initialState: SessionState = {
  currentSession: null,
  isLoading: false,
  error: null,
  isCreating: false,
};

// Reducer function
function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_SESSION':
      return { ...state, currentSession: action.payload };
    case 'SET_CREATING':
      return { ...state, isCreating: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'RESET_SESSION':
      return { ...initialState };
    default:
      return state;
  }
}

// Context interface
interface SessionContextType {
  state: SessionState;
  createSession: (idea: string) => Promise<void>;
  loadSession: (sessionId: string) => Promise<void>;
  clearSession: () => void;
}

// Create context
const SessionContext = createContext<SessionContextType | undefined>(undefined);

// Provider component
interface SessionProviderProps {
  children: ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  // Create a new session
  const createSession = useCallback(async (idea: string): Promise<void> => {
    try {
      dispatch({ type: 'SET_CREATING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      // Generate a temporary user ID (in a real app, this would come from auth)
      const userId = `user_${Date.now()}`;
      
      console.log('Starting session creation for user:', userId, 'with idea:', idea);
      
      const response: CreateSessionResponse = await apiService.createSession(userId, idea);
      
      console.log('API Response:', response);
      
      if (response && response.status === 'success') {
        const session: Session = {
          session_id: response.session_id,
          user_id: userId,
          status: response.status,
          message: response.message,
          stage: response.stage,
          needs_input: response.needs_input,
          current_section: undefined,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        
        console.log('Created session object:', session);
        dispatch({ type: 'SET_SESSION', payload: session });
      } else {
        console.error('Invalid response format:', response);
        throw new Error(response?.message || 'Failed to create session - invalid response format');
      }
    } catch (error) {
      console.error('Session creation error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_CREATING', payload: false });
    }
  }, []);

  // Set session manually (useful for navigation)
  const setSession = useCallback((session: Session | null) => {
    dispatch({ type: 'SET_SESSION', payload: session });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Reset session state
  const resetSession = useCallback(() => {
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  // Refresh current session data
  const refreshSession = useCallback(async () => {
    if (!state.currentSession) return;
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });
      
      const updatedSession = await apiService.getSession(state.currentSession.session_id);
      dispatch({ type: 'SET_SESSION', payload: updatedSession });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to refresh session';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.currentSession]);

  /**
   * Load an existing session by ID
   */
  const loadSession = useCallback(async (sessionId: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Load the real session data from the backend
      // We'll use the PRD endpoint to get session information since that's what we have
      const prdResponse = await apiService.getPRD(sessionId);
      
      // Create a proper session object from the PRD response
      const session: Session = {
        session_id: sessionId,
        user_id: 'current_user', // This would come from auth context
        status: prdResponse.status,
        message: prdResponse.current_section || 'Session loaded successfully',
        stage: prdResponse.current_stage as any,
        needs_input: false, // This would be determined by the current state
        current_section: prdResponse.current_section,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      console.log('Loaded session from backend:', session);
      dispatch({ type: 'SET_SESSION', payload: session });
    } catch (error) {
      console.error('Failed to load session:', error);
      
      // If PRD endpoint fails, try to create a basic session object
      // This might happen if the session is very new and no PRD content exists yet
      const fallbackSession: Session = {
        session_id: sessionId,
        user_id: 'current_user',
        status: 'success',
        message: 'Session loaded, waiting for AI agent...',
        stage: 'init',
        needs_input: true,
        current_section: undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      console.log('Using fallback session:', fallbackSession);
      dispatch({ type: 'SET_SESSION', payload: fallbackSession });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  /**
   * Clear current session
   */
  const clearSession = useCallback(() => {
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  // Context value
  const value = {
    state,
    createSession,
    loadSession,
    clearSession,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

// Custom hook to use session context
export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

// Export the context for testing purposes
export { SessionContext };
