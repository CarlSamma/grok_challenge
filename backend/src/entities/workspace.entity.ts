import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { WorkspaceMember } from './workspace-member.entity';
import { ChatSession } from './chat-session.entity';

@Entity('workspaces')
export class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  owner_id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  theme: 'reputational' | 'investigative' | 'compliance' | 'research';

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => User, (user) => user.workspaces)
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(
    () => WorkspaceMember,
    (member) => member.workspace,
  )
  members: WorkspaceMember[];

  @OneToMany(() => ChatSession, (session) => session.workspace)
  sessions: ChatSession[];
}
