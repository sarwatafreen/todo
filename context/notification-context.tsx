'use client';

import React, { createContext, useContext, useReducer } from 'react';
import Notification from '../components/Notification';

// Define types
interface NotificationItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

interface NotificationState {
  notifications: NotificationItem[];
}

interface NotificationAction {
  type: string;
  payload?: any;
}

interface NotificationContextType {
  notifications: NotificationItem[];
  showNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => void;
  hideNotification: (id: string) => void;
}

// Initial state
const initialState: NotificationState = {
  notifications: [],
};

// Notification context
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Reducer function
const notificationReducer = (state: NotificationState, action: NotificationAction): NotificationState => {
  switch (action.type) {
    case 'SHOW_NOTIFICATION':
      return {
        ...state,
        notifications: [
          ...state.notifications,
          {
            id: action.payload.id,
            message: action.payload.message,
            type: action.payload.type,
            duration: action.payload.duration,
          },
        ],
      };
    case 'HIDE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(notification => notification.id !== action.payload.id),
      };
    default:
      return state;
  }
};

// Notification provider component
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => {
    const id = Math.random().toString(36).substring(2, 9);
    dispatch({
      type: 'SHOW_NOTIFICATION',
      payload: {
        id,
        message,
        type,
        duration,
      },
    });
  };

  const hideNotification = (id: string) => {
    dispatch({
      type: 'HIDE_NOTIFICATION',
      payload: { id },
    });
  };

  const value = {
    notifications: state.notifications,
    showNotification,
    hideNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {state.notifications.map(notification => (
        <Notification
          key={notification.id}
          message={notification.message}
          type={notification.type}
          duration={notification.duration}
          onClose={() => hideNotification(notification.id)}
        />
      ))}
    </NotificationContext.Provider>
  );
};

// Custom hook to use notification context
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};