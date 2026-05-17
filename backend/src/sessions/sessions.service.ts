import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ChatSession } from '../entities/chat-session.entity';
import { ChatTurn } from '../entities/chat-turn.entity';
import { CreateSessionDto, UpdateSessionDto } from './dto/session.dto';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(ChatSession)
    private readonly sessionRepository: Repository<ChatSession>,
    @InjectRepository(ChatTurn)
    private readonly turnRepository: Repository<ChatTurn>,
  ) {}

  async create(userId: string, createSessionDto: CreateSessionDto) {
    const session = this.sessionRepository.create({
      workspace_id: createSessionDto.workspace_id,
      user_id: userId,
      title:
        createSessionDto.title ||
        `Chat ${new Date().toLocaleString()}`,
      status: 'active',
    });

    return this.sessionRepository.save(session);
  }

  async findById(id: string) {
    const session = await this.sessionRepository.findOne({
      where: { id },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  async findByWorkspace(workspaceId: string, userId: string) {
    return this.sessionRepository
      .createQueryBuilder('session')
      .where('session.workspace_id = :workspaceId', { workspaceId })
      .andWhere('session.user_id = :userId', { userId })
      .orderBy('session.updated_at', 'DESC')
      .getMany();
  }

  async getTranscript(sessionId: string) {
    const turns = await this.turnRepository.find({
      where: { session_id: sessionId },
      order: { created_at: 'ASC' },
    });

    return turns;
  }

  async update(
    id: string,
    userId: string,
    updateSessionDto: UpdateSessionDto,
  ) {
    const session = await this.findById(id);

    if (session.user_id !== userId) {
      throw new ForbiddenException('Can only update own sessions');
    }

    Object.assign(session, updateSessionDto);
    session.updated_at = new Date();
    return this.sessionRepository.save(session);
  }

  async delete(id: string, userId: string) {
    const session = await this.findById(id);

    if (session.user_id !== userId) {
      throw new ForbiddenException('Can only delete own sessions');
    }

    // Delete associated turns
    await this.turnRepository.delete({ session_id: id });
    return this.sessionRepository.remove(session);
  }

  async addTurn(sessionId: string, role: string, content: string) {
    const turn = this.turnRepository.create({
      session_id: sessionId,
      role: role as 'user' | 'assistant' | 'system',
      content,
    });

    return this.turnRepository.save(turn);
  }

  async saveTurn(
    sessionId: string,
    role: string,
    content: string,
    xaiResponseId?: string,
    toolUse?: Record<string, unknown>,
  ) {
    const turn = this.turnRepository.create({
      session_id: sessionId,
      role: role as 'user' | 'assistant' | 'system',
      content,
      xai_response_id: xaiResponseId,
      tool_use: toolUse,
    });

    await this.turnRepository.save(turn);

    // Update session's last response ID if provided
    if (xaiResponseId) {
      const session = await this.findById(sessionId);
      session.xai_previous_response_id = xaiResponseId;
      session.updated_at = new Date();
      await this.sessionRepository.save(session);
    }

    return turn;
  }
}
