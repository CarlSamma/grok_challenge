import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ChatSession } from './chat-session.entity';

@Entity('chat_turns')
export class ChatTurn {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  session_id: string;

  @Column({ type: 'varchar', length: 50 })
  role: 'user' | 'assistant' | 'system';

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  xai_response_id: string;

  @Column({ type: 'jsonb', nullable: true })
  tool_use: Record<string, unknown>;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => ChatSession, (session) => session.turns)
  @JoinColumn({ name: 'session_id' })
  session: ChatSession;
}
