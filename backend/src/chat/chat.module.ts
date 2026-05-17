import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { XaiModule } from '../xai/xai.module';
import { SessionsModule } from '../sessions/sessions.module';

@Module({
  imports: [XaiModule, SessionsModule],
  providers: [ChatService],
  controllers: [ChatController],
  exports: [ChatService],
})
export class ChatModule {}
