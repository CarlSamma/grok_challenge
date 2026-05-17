'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '../services/api';
import { ChatTurn, XSearchParams } from '@grok/shared';

export function useChat(sessionId: string) {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTranscript = useCallback(async () => {
    try {
      setLoading(true);
      const transcript = await apiClient.get(
        `/sessions/${sessionId}/transcript`,
      );
      setMessages(transcript);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  const sendMessage = useCallback(
    async (
      content: string,
      xSearchParams?: XSearchParams,
    ) => {
      try {
        setLoading(true);
        setError(null);

        // Add user message optimistically
        const userMessage: ChatTurn = {
          id: `temp-${Date.now()}`,
          session_id: sessionId,
          role: 'user',
          content,
          created_at: new Date(),
        };
        setMessages((prev) => [...prev, userMessage]);

        // Send to backend
        const response = await apiClient.post('/chat/message', {
          session_id: sessionId,
          message: content,
          x_search_params: xSearchParams,
        });

        // Add assistant message
        const assistantMessage: ChatTurn = {
          id: response.responseId,
          session_id: sessionId,
          role: 'assistant',
          content: response.content,
          xai_response_id: response.responseId,
          created_at: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [sessionId],
  );

  const streamMessage = useCallback(
    async (
      content: string,
      onChunk: (chunk: string) => void,
      xSearchParams?: XSearchParams,
    ) => {
      try {
        setLoading(true);
        setError(null);

        // Add user message optimistically
        const userMessage: ChatTurn = {
          id: `temp-${Date.now()}`,
          session_id: sessionId,
          role: 'user',
          content,
          created_at: new Date(),
        };
        setMessages((prev) => [...prev, userMessage]);

        // Create streaming request
        const params = new URLSearchParams({
          message: content,
        });
        if (xSearchParams) {
          params.append('x_search_params', JSON.stringify(xSearchParams));
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/chat/stream/${sessionId}?${params}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${localStorage.getItem('access_token')}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(`Streaming failed: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No response body');
        }

        let fullContent = '';
        const decoder = new TextDecoder();

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.type === 'text' && data.chunk) {
                  fullContent += data.chunk;
                  onChunk(data.chunk);
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          }
        }

        // Add assistant message with full content
        const assistantMessage: ChatTurn = {
          id: `streaming-${Date.now()}`,
          session_id: sessionId,
          role: 'assistant',
          content: fullContent,
          created_at: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [sessionId],
  );

  return {
    messages,
    loading,
    error,
    loadTranscript,
    sendMessage,
    streamMessage,
  };
}
