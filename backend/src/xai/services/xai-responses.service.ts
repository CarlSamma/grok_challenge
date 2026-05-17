import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { XAIRequestDto, XAIResponseDto } from '../dto/xai.dto';

@Injectable()
export class XaiResponsesService {
  private readonly logger = new Logger(XaiResponsesService.name);
  private readonly apiKey = process.env.XAI_API_KEY;
  private readonly apiBaseUrl = process.env.XAI_API_BASE_URL || 'https://api.x.ai/api/v1';

  async callResponsesAPI(request: XAIRequestDto): Promise<XAIResponseDto> {
    try {
      this.logger.debug(`Calling xAI Responses API with model: ${request.model}`);

      const response = await axios.post(
        `${this.apiBaseUrl}/chat/completions`,
        request,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error(`xAI API error: ${error.message}`, error);
      throw error;
    }
  }

  async *streamResponsesAPI(
    request: XAIRequestDto,
  ): AsyncGenerator<string, void, unknown> {
    try {
      this.logger.debug('Starting streaming call to xAI Responses API');

      const response = await axios.post(
        `${this.apiBaseUrl}/chat/completions`,
        { ...request, stream: true },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          responseType: 'stream',
        },
      );

      for await (const chunk of response.data) {
        const line = chunk.toString('utf8').trim();

        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            break;
          }

          try {
            const parsed = JSON.parse(data);
            if (
              parsed.choices?.[0]?.delta?.content
            ) {
              yield parsed.choices[0].delta.content;
            }
          } catch (e) {
            this.logger.warn(`Failed to parse stream chunk: ${data}`);
          }
        }
      }
    } catch (error) {
      this.logger.error(`xAI streaming error: ${error.message}`, error);
      throw error;
    }
  }

  parseResponse(response: XAIResponseDto) {
    const textContent = response.output.content
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join('');

    const toolCalls = response.output.content
      .filter((c) => c.type === 'tool_use')
      .map((c) => ({
        id: c.tool_use_id,
        name: c.tool_name,
        input: c.tool_input,
      }));

    return {
      content: textContent,
      toolCalls,
      responseId: response.id,
      usage: response.usage,
    };
  }
}
