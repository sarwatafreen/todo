// API functions for authentication operations

import { apiClient } from './api-client';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials extends LoginCredentials {
  confirmPassword?: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: {
    id: number;
    email: string;
  };
}

interface RegisterResponse {
  access_token: string;
  token_type: string;
  user: {
    id: number;
    email: string;
  };
}

interface LogoutResponse {
  message: string;
}

// Login API call
export const loginApi = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  try {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  } catch (error: any) {
    throw new Error(error.message || 'Login failed');
  }
};

// Register API call
export const registerApi = async (credentials: RegisterCredentials): Promise<RegisterResponse> => {
  try {
    const response = await apiClient.post('/auth/register', {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.message || 'Registration failed');
  }
};

// Logout API call
export const logoutApi = async (token: string): Promise<LogoutResponse> => {
  try {
    const response = await apiClient.post('/auth/logout', {}, token);
    return response.data;
  } catch (error: any) {
    // Even if logout fails on the server, we should still clear the local session
    console.warn('Logout API call failed:', error.message);
    // We'll still consider the logout successful locally
    return { message: 'Logged out successfully' };
  }
};

// Verify token API call
export const verifyTokenApi = async (token: string): Promise<boolean> => {
  try {
    // We can use a simple API call that requires authentication to verify the token
    const response = await apiClient.get('/auth/me', token);
    return !!response.data;
  } catch (error) {
    return false;
  }
};