// User and Auth
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'analyst' | 'viewer';
  created_at: Date;
}

// Workspace
export interface Workspace {
  id: string;
  owner_id: string;
  name: string;
  description?: string;
  theme?: 'reputational' | 'investigative' | 'compliance' | 'research';
  created_at: Date;
}

// Chat Session
export interface ChatSession {
  id: string;
  workspace_id: string;
  user_id: string;
  title: string;
  status: 'active' | 'archived';
  xai_previous_response_id?: string;
  created_at: Date;
  updated_at: Date;
}

// Chat Turn (individual message)
export interface ChatTurn {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  xai_response_id?: string;
  tool_use?: Record<string, unknown>;
  created_at: Date;
}

// Memory Item
export interface MemoryItem {
  id: string;
  scope_type: 'user' | 'workspace' | 'session' | 'report';
  scope_id: string;
  summary: string;
  source_type: 'chat' | 'report' | 'manual';
  source_ref?: string;
  entities: string[];
  confidence: number; // 0-1
  embedding?: number[];
  created_at: Date;
}

// X Search Parameters
export interface XSearchParams {
  allowed_x_handles?: string[];
  excluded_x_handles?: string[];
  from_date?: string;
  to_date?: string;
  include_images?: boolean;
  include_videos?: boolean;
  max_results?: number;
}

// Report
export interface Report {
  id: string;
  workspace_id: string;
  session_id: string;
  title: string;
  report_type: 'analysis' | 'comparison' | 'monitoring' | 'custom';
  subject_handles: string[];
  time_range: {
    from: Date;
    to: Date;
  };
  markdown_body: string;
  html_body?: string;
  pdf_url?: string;
  version: number;
  created_at: Date;
  updated_at: Date;
}

// xAI Responses API Request
export interface XAIResponseRequest {
  model: string;
  input: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  tools?: Array<{
    type: 'x_search';
    allowed_x_handles?: string[];
    excluded_x_handles?: string[];
    from_date?: string;
    to_date?: string;
  }>;
  previous_response_id?: string;
  store?: boolean;
}

// xAI Responses API Response
export interface XAIResponse {
  id: string;
  model: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
  };
  output: {
    role: string;
    content: Array<{
      type: 'text' | 'tool_use';
      text?: string;
      tool_use_id?: string;
      tool_name?: string;
      tool_input?: Record<string, unknown>;
    }>;
  };
}

// Audit Event
export interface AuditEvent {
  id: string;
  workspace_id: string;
  user_id: string;
  event_type: 'chat_message' | 'report_export' | 'memory_save' | 'config_change';
  resource_type: string;
  resource_id: string;
  action: string;
  details: Record<string, unknown>;
  created_at: Date;
}
