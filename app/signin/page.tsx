'use client';

import React from 'react';
import Link from 'next/link';
import PublicRoute from '@/components/PublicRoute';
import { AuthForm } from '@/components/AuthForm';

const SigninPage = () => {
  return (
    <PublicRoute>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4">
        <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl shadow-md p-8 space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome Back</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Sign in to your account
            </p>
          </div>

          <AuthForm mode="login" />

          <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
            Don't have an account?{' '}
            <Link
              href="/signup"
              className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </PublicRoute>
  );
};

export default SigninPage;