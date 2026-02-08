'use client';

import React from 'react';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If user is already authenticated, redirect to tasks
    if (state.user) {
      router.push('/tasks');
    }
  }, [state.user, router]);

  // If user is not authenticated, render the children
  if (!state.user) {
    return <>{children}</>;
  }

  // If authenticated, return null (router will handle redirect)
  return null;
};

export default PublicRoute;