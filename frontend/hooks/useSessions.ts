'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '../services/api';
import { ChatSession } from '@grok/shared';

export function useSessions(workspaceId: string) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.get(
        `/sessions?workspace_id=${workspaceId}`,
      );
      setSessions(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  const createSession = useCallback(
    async (title?: string) => {
      try {
        setLoading(true);
        const session = await apiClient.post('/sessions', {
          workspace_id: workspaceId,
          title: title || `Chat ${new Date().toLocaleString()}`,
        });
        setSessions((prev) => [session, ...prev]);
        setActiveSession(session);
        setError(null);
        return session;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [workspaceId],
  );

  const deleteSession = useCallback(async (sessionId: string) => {
    try {
      setLoading(true);
      await apiClient.delete(`/sessions/${sessionId}`);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSession?.id === sessionId) {
        setActiveSession(null);
      }
      setError(null);
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [activeSession]);

  return {
    sessions,
    activeSession,
    setActiveSession,
    loading,
    error,
    fetchSessions,
    createSession,
    deleteSession,
  };
}
