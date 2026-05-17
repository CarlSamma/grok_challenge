'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import { User } from '@grok/shared';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is logged in on mount
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setLoading(true);
      const profile = await apiClient.get('/auth/profile');
      setUser(profile);
      setError(null);
    } catch (err: any) {
      setUser(null);
      // 401 is expected if not logged in
      if (err.message !== 'API error: 401') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await apiClient.post('/auth/login', { email, password });
      apiClient.setToken(response.access_token);
      setUser(response.user);
      setError(null);
      return response;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    email: string,
    name: string,
    password: string,
  ) => {
    try {
      setLoading(true);
      const response = await apiClient.post('/auth/register', {
        email,
        name,
        password,
      });
      apiClient.setToken(response.access_token);
      setUser(response.user);
      setError(null);
      return response;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiClient.clearToken();
    setUser(null);
  };

  return {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };
}
