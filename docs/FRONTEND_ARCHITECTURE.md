# Frontend Architecture

## Overview

The frontend is built with Next.js 14 and React 18, providing a modern web application for interacting with the Grok chatbot.

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   ├── auth/               # Auth pages
│   ├── chat/               # Chat interface
│   └── workspaces/         # Workspace selection
├── components/
│   ├── chat/               # Chat components
│   ├── layout/             # Layout components
│   └── common/             # Reusable components
├── hooks/
│   ├── useChat.ts
│   ├── useWorkspace.ts
│   └── useAuth.ts
├── services/
│   ├── api.ts              # API client
│   └── streaming.ts        # SSE streaming
└── styles/
    └── globals.css         # Tailwind styles
```

## Key Components (Phase 1)

### ChatInterface
Main chat UI component displaying messages and composer.

```typescript
// components/chat/ChatInterface.tsx
export function ChatInterface({ sessionId }: Props) {
  const { messages, sendMessage, loading } = useChat(sessionId);
  
  return (
    <div className="flex flex-col h-full">
      <MessageList messages={messages} />
      <MessageComposer onSend={sendMessage} disabled={loading} />
    </div>
  );
}
```

### StreamingMessage
Renders individual messages with streaming support.

```typescript
// components/chat/StreamingMessage.tsx
export function StreamingMessage({ message, isStreaming }: Props) {
  return (
    <div className={`message ${message.role}`}>
      <Markdown content={message.content} />
      {isStreaming && <LoadingIndicator />}
    </div>
  );
}
```

### WorkspaceSelector
Dropdown for workspace selection.

```typescript
// components/layout/WorkspaceSelector.tsx
export function WorkspaceSelector() {
  const { workspaces, activeWorkspace, setActiveWorkspace } = useWorkspace();
  
  return (
    <select 
      value={activeWorkspace?.id}
      onChange={(e) => setActiveWorkspace(e.target.value)}
    >
      {workspaces.map(ws => (
        <option key={ws.id} value={ws.id}>{ws.name}</option>
      ))}
    </select>
  );
}
```

## Custom Hooks

### useChat
Manages chat state and interaction with the backend.

```typescript
// hooks/useChat.ts
export function useChat(sessionId: string) {
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (content: string, xSearchParams?: XSearchParams) => {
    setLoading(true);
    
    // Add user message optimistically
    setMessages(prev => [...prev, {
      id: 'temp',
      role: 'user',
      content,
      created_at: new Date(),
    }]);

    try {
      // Stream response using SSE
      await streamChatResponse(sessionId, content, (chunk) => {
        setMessages(prev => {
          // Update last message with streamed content
          const updated = [...prev];
          if (updated[updated.length - 1].role === 'assistant') {
            updated[updated.length - 1].content += chunk;
          }
          return updated;
        });
      });
    } finally {
      setLoading(false);
    }
  };

  return { messages, sendMessage, loading };
}
```

### useWorkspace
Manages workspace context.

```typescript
// hooks/useWorkspace.ts
export function useWorkspace() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);

  useEffect(() => {
    // Fetch workspaces from API
    apiClient.get('/workspaces').then(setWorkspaces);
  }, []);

  return { workspaces, activeWorkspace, setActiveWorkspace };
}
```

### useAuth
Manages authentication state.

```typescript
// hooks/useAuth.ts
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    apiClient.get('/auth/profile')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password });
    setUser(response.data.user);
    return response.data;
  };

  const logout = () => {
    apiClient.post('/auth/logout');
    setUser(null);
  };

  return { user, loading, login, logout };
}
```

## API Client

### Centralized API Service

```typescript
// services/api.ts
const apiClient = createApiClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Add JWT token to requests
apiClient.interceptors.request.use((config) => {
  const token = getToken(); // From localStorage or cookies
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
```

## Streaming Architecture

### SSE Handler

```typescript
// services/streaming.ts
export async function streamChatResponse(
  sessionId: string,
  message: string,
  onChunk: (chunk: string) => void,
): Promise<void> {
  const eventSource = new EventSource(
    `/api/chat/stream/${sessionId}?message=${encodeURIComponent(message)}`
  );

  return new Promise((resolve, reject) => {
    eventSource.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'text') {
        onChunk(data.chunk);
      }
    });

    eventSource.addEventListener('done', () => {
      eventSource.close();
      resolve();
    });

    eventSource.addEventListener('error', (error) => {
      eventSource.close();
      reject(error);
    });
  });
}
```

## Page Structure (Phase 1)

### Authentication Pages

```typescript
// app/auth/login/page.tsx
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (email: string, password: string) => {
    await login(email, password);
    router.push('/workspaces');
  };

  return (
    <div className="login-container">
      <LoginForm onSubmit={handleLogin} />
    </div>
  );
}
```

### Workspace Selection

```typescript
// app/workspaces/page.tsx
export default function WorkspacesPage() {
  const { workspaces } = useWorkspace();

  return (
    <div className="workspaces-container">
      <h1>Select Workspace</h1>
      {workspaces.map(ws => (
        <WorkspaceCard key={ws.id} workspace={ws} />
      ))}
    </div>
  );
}
```

### Chat Page

```typescript
// app/chat/page.tsx
export default function ChatPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session');

  return (
    <div className="chat-container">
      <Header sessionId={sessionId} />
      <ChatInterface sessionId={sessionId} />
    </div>
  );
}
```

## Styling Strategy

### Tailwind CSS

The project uses Tailwind CSS for styling with a custom theme:

```typescript
// tailwind.config.ts
export default {
  theme: {
    colors: {
      primary: '#1f2937',
      secondary: '#6b7280',
      accent: '#3b82f6',
    },
  },
};
```

### Component Patterns

```typescript
// Well-scoped Tailwind classes
<div className="flex flex-col h-full">
  <header className="bg-primary text-white p-4">
    Chat Interface
  </header>
  <main className="flex-1 overflow-y-auto p-4">
    {/* Content */}
  </main>
</div>
```

## State Management

The frontend uses React hooks for state management initially (Phase 1).

**Strategy**:
- Local component state for UI ephemeral state
- Custom hooks for shared logic
- API service for backend communication

**Future (Phase 2)**:
- Consider Context API for workspace/user state
- Optional: Redux Toolkit if complexity increases

## Performance Optimizations

### Image Optimization
```typescript
import Image from 'next/image';

<Image
  src="/logo.png"
  alt="Logo"
  width={200}
  height={200}
/>
```

### Code Splitting
Next.js automatically code-splits at the page level. For components:

```typescript
import dynamic from 'next/dynamic';

const ReportView = dynamic(() => import('./ReportView'), {
  loading: () => <LoadingSpinner />,
});
```

### Data Fetching
Use SWR for client-side data fetching:

```typescript
import useSWR from 'swr';

const { data: session } = useSWR(`/api/sessions/${sessionId}`, fetcher);
```

## Error Handling

### Error Boundary Component

```typescript
// components/ErrorBoundary.tsx
export class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error) {
    // Log error and show fallback UI
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

## Testing

### Component Testing
```typescript
// components/chat/__tests__/ChatInterface.test.tsx
import { render, screen } from '@testing-library/react';
import { ChatInterface } from '../ChatInterface';

describe('ChatInterface', () => {
  it('renders message input', () => {
    render(<ChatInterface sessionId="test" />);
    expect(screen.getByPlaceholderText(/type message/i)).toBeInTheDocument();
  });
});
```

## Accessibility

The frontend follows WCAG 2.1 AA standards:

```typescript
<button 
  aria-label="Send message"
  onClick={handleSend}
>
  Send
</button>

<div role="log" aria-live="polite" aria-label="Messages">
  {messages.map(msg => (
    <div key={msg.id}>{msg.content}</div>
  ))}
</div>
```

## Next Steps (Phase 2)

- [ ] Add Memory Panel component for workspace context
- [ ] Implement Report View for document display
- [ ] Add Thread Inspector for X search results
- [ ] Implement Report Export (PDF, Markdown)
- [ ] Add Session History view

## Future Enhancements (Phase 3)

- [ ] Dark mode toggle
- [ ] Real-time collaboration
- [ ] Advanced filters for search
- [ ] Dashboard with analytics
- [ ] Mobile responsive improvements
