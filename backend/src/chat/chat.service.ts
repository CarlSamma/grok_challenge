import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { XaiResponsesService } from '../xai/services/xai-responses.service';
import { XSearchService } from '../xai/services/x-search.service';
import { SessionsService } from '../sessions/sessions.service';
import { XSearchParams } from '@grok/shared';

const SYSTEM_PROMPT = `You are an agentic analyst assistant for Grok. You analyze public content from X (formerly Twitter) and provide structured insights.

Key principles:
- Only analyze publicly available data
- Clearly distinguish between facts, inferences, and hypotheses
- Always specify the time period and subjects analyzed
- Never attribute psychological intentions as facts
- Provide analysis suitable for professional reporting

When analyzing X content, always include:
1. Clear summary of findings
2. Time period covered
3. Handles/accounts analyzed
4. Key patterns and themes
5. Confidence level of conclusions
6. Limitations of the analysis`;

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly xaiService: XaiResponsesService,
    private readonly xSearchService: XSearchService,
    private readonly sessionsService: SessionsService,
  ) {}

  async processMessage(
    sessionId: string,
    userId: string,
    message: string,
    xSearchParams?: XSearchParams,
  ) {
    // Verify session exists and belongs to user
    const session = await this.sessionsService.findById(sessionId);
    if (session.user_id !== userId) {
      throw new NotFoundException('Session not found');
    }

    // Save user message
    await this.sessionsService.saveTurn(sessionId, 'user', message);

    // Build xAI request
    const tools = xSearchParams
      ? [this.xSearchService.buildXSearchTool(xSearchParams)]
      : undefined;

    const request = {
      model: 'grok-4.3',
      input: [
        {
          role: 'system' as const,
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user' as const,
          content: message,
        },
      ],
      tools,
      previous_response_id: session.xai_previous_response_id,
      store: true,
    };

    // Call xAI Responses API
    const response = await this.xaiService.callResponsesAPI(request);

    // Parse response
    const parsed = this.xaiService.parseResponse(response);

    // Save assistant turn with response ID
    await this.sessionsService.saveTurn(
      sessionId,
      'assistant',
      parsed.content,
      response.id,
      parsed.toolCalls.length > 0
        ? { tools: parsed.toolCalls }
        : undefined,
    );

    this.logger.debug(
      `Processed message in session ${sessionId}, xAI response: ${response.id}`,
    );

    return {
      content: parsed.content,
      responseId: response.id,
      toolCalls: parsed.toolCalls,
      usage: parsed.usage,
    };
  }

  async *streamMessage(
    sessionId: string,
    userId: string,
    message: string,
    xSearchParams?: XSearchParams,
  ): AsyncGenerator<string, void, unknown> {
    // Verify session exists and belongs to user
    const session = await this.sessionsService.findById(sessionId);
    if (session.user_id !== userId) {
      throw new NotFoundException('Session not found');
    }

    // Save user message
    await this.sessionsService.saveTurn(sessionId, 'user', message);

    // Build xAI request
    const tools = xSearchParams
      ? [this.xSearchService.buildXSearchTool(xSearchParams)]
      : undefined;

    const request = {
      model: 'grok-4.3',
      input: [
        {
          role: 'system' as const,
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user' as const,
          content: message,
        },
      ],
      tools,
      previous_response_id: session.xai_previous_response_id,
      store: true,
    };

    let fullContent = '';
    let responseId: string;

    // Stream from xAI
    for await (const chunk of this.xaiService.streamResponsesAPI(request)) {
      fullContent += chunk;
      yield chunk;
    }

    // TODO: Get response ID from final metadata when available
    // For now, make a separate call to get the response ID
    // This is a workaround until streaming response metadata is available

    // Save assistant turn
    await this.sessionsService.saveTurn(
      sessionId,
      'assistant',
      fullContent,
    );

    this.logger.debug(
      `Streamed message in session ${sessionId}`,
    );
  }
}
