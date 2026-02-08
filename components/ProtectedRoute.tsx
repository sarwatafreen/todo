'use client';

import React from 'react';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If user is not authenticated, redirect to signin
    if (!state.user && !state.isLoading) {
      router.push('/signin');
    }
  }, [state.user, state.isLoading, router]);

  // Show loading while checking authentication status
  if (state.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-lg text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user is authenticated, render the children
  if (state.user) {
    return <>{children}</>;
  }

  // If not authenticated and not loading, return null (router will handle redirect)
  return null;
};

export default ProtectedRoute;