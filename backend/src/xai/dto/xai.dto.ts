import { XSearchParams } from '@grok/shared';

export class XAIMessageDto {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class XAIRequestDto {
  model: string;
  input: XAIMessageDto[];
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

export class XAIResponseDto {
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

export class ChatMessageDto {
  sessionId: string;
  message: string;
  xSearchParams?: XSearchParams;
}
