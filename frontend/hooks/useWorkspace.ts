'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import { Workspace } from '@grok/shared';

export function useWorkspace() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspaces = async () => {
    try {
      setLoading(true);
      const data = await apiClient.get('/workspaces');
      setWorkspaces(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createWorkspace = async (
    name: string,
    description?: string,
    theme?: string,
  ) => {
    try {
      setLoading(true);
      const workspace = await apiClient.post('/workspaces', {
        name,
        description,
        theme,
      });
      setWorkspaces([...workspaces, workspace]);
      setActiveWorkspace(workspace);
      setError(null);
      return workspace;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    workspaces,
    activeWorkspace,
    setActiveWorkspace,
    loading,
    error,
    fetchWorkspaces,
    createWorkspace,
  };
}
