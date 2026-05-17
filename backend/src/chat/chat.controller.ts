import {
  Controller,
  Post,
  Get,
  Sse,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  MessageEvent,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { XSearchParams } from '@grok/shared';

@Controller('api/chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('message')
  async sendMessage(
    @Request() req,
    @Body()
    body: {
      session_id: string;
      message: string;
      x_search_params?: XSearchParams;
    },
  ) {
    return this.chatService.processMessage(
      body.session_id,
      req.user.id,
      body.message,
      body.x_search_params,
    );
  }

  @Sse('stream/:sessionId')
  async stream(
    @Param('sessionId') sessionId: string,
    @Query('message') message: string,
    @Query('x_search_params') xSearchParamsStr?: string,
    @Request() req?: any,
  ): Promise<Observable<MessageEvent>> {
    const xSearchParams = xSearchParamsStr
      ? JSON.parse(xSearchParamsStr)
      : undefined;

    return new Observable((observer) => {
      const userId = req?.user?.id;
      let buffer = '';

      this.chatService
        .streamMessage(sessionId, userId, message, xSearchParams)
        .then(async (generator) => {
          for await (const chunk of generator) {
            buffer += chunk;
            observer.next({
              data: JSON.stringify({
                type: 'text',
                chunk,
              }),
            });
          }

          observer.next({
            data: JSON.stringify({
              type: 'done',
              fullContent: buffer,
            }),
          });
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
        });
    });
  }
}
