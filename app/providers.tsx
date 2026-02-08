'use client';

import React from 'react';
import { AuthProvider } from '@/context/auth-context';
import { NotificationProvider } from '@/context/notification-context';
import { LoadingProvider } from '@/context/loading-context';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <NotificationProvider>
        <LoadingProvider>
          {children}
        </LoadingProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}