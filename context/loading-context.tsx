'use client';

import React, { createContext, useContext, useReducer } from 'react';

// Define types
interface LoadingState {
  globalLoading: boolean;
  loadingMessages: Record<string, string>;
}

interface LoadingAction {
  type: string;
  payload?: any;
}

interface LoadingContextType {
  state: LoadingState;
  showGlobalLoading: (message?: string) => void;
  hideGlobalLoading: () => void;
  showLoading: (id: string, message?: string) => void;
  hideLoading: (id: string) => void;
}

// Initial state
const initialState: LoadingState = {
  globalLoading: false,
  loadingMessages: {},
};

// Loading context
const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

// Reducer function
const loadingReducer = (state: LoadingState, action: LoadingAction): LoadingState => {
  switch (action.type) {
    case 'SHOW_GLOBAL_LOADING':
      return {
        ...state,
        globalLoading: true,
      };
    case 'HIDE_GLOBAL_LOADING':
      return {
        ...state,
        globalLoading: false,
      };
    case 'SHOW_LOADING':
      return {
        ...state,
        loadingMessages: {
          ...state.loadingMessages,
          [action.payload.id]: action.payload.message || 'Loading...',
        },
      };
    case 'HIDE_LOADING':
      const newMessages = { ...state.loadingMessages };
      delete newMessages[action.payload.id];
      return {
        ...state,
        loadingMessages: newMessages,
      };
    default:
      return state;
  }
};

// Loading provider component
export const LoadingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(loadingReducer, initialState);

  const showGlobalLoading = (message?: string) => {
    dispatch({ type: 'SHOW_GLOBAL_LOADING' });
  };

  const hideGlobalLoading = () => {
    dispatch({ type: 'HIDE_GLOBAL_LOADING' });
  };

  const showLoading = (id: string, message?: string) => {
    dispatch({
      type: 'SHOW_LOADING',
      payload: { id, message },
    });
  };

  const hideLoading = (id: string) => {
    dispatch({
      type: 'HIDE_LOADING',
      payload: { id },
    });
  };

  const value = {
    state,
    showGlobalLoading,
    hideGlobalLoading,
    showLoading,
    hideLoading,
  };

  return <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>;
};

// Custom hook to use loading context
export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};