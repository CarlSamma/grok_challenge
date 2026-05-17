import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Workspace } from '../entities/workspace.entity';
import { WorkspaceMember } from '../entities/workspace-member.entity';
import { User } from '../entities/user.entity';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto/workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepository: Repository<Workspace>,
    @InjectRepository(WorkspaceMember)
    private readonly memberRepository: Repository<WorkspaceMember>,
  ) {}

  async create(userId: string, createWorkspaceDto: CreateWorkspaceDto) {
    const workspace = this.workspaceRepository.create({
      ...createWorkspaceDto,
      owner_id: userId,
    });

    const saved = await this.workspaceRepository.save(workspace);

    // Add creator as admin member
    await this.memberRepository.save({
      workspace_id: saved.id,
      user_id: userId,
      role: 'admin',
    });

    return saved;
  }

  async findById(id: string) {
    const workspace = await this.workspaceRepository.findOne({
      where: { id },
      relations: ['owner', 'members'],
    });

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return workspace;
  }

  async findByUser(userId: string) {
    return this.workspaceRepository
      .createQueryBuilder('workspace')
      .leftJoinAndSelect('workspace.members', 'members')
      .where('workspace.owner_id = :userId', { userId })
      .orWhere('members.user_id = :userId', { userId })
      .distinct(true)
      .getMany();
  }

  async update(
    id: string,
    userId: string,
    updateWorkspaceDto: UpdateWorkspaceDto,
  ) {
    const workspace = await this.findById(id);

    if (workspace.owner_id !== userId) {
      throw new ForbiddenException('Only workspace owner can update');
    }

    Object.assign(workspace, updateWorkspaceDto);
    return this.workspaceRepository.save(workspace);
  }

  async delete(id: string, userId: string) {
    const workspace = await this.findById(id);

    if (workspace.owner_id !== userId) {
      throw new ForbiddenException('Only workspace owner can delete');
    }

    return this.workspaceRepository.remove(workspace);
  }

  async addMember(
    workspaceId: string,
    userId: string,
    memberId: string,
    role: 'admin' | 'analyst' | 'viewer',
  ) {
    const workspace = await this.findById(workspaceId);

    if (workspace.owner_id !== userId) {
      throw new ForbiddenException('Only workspace owner can add members');
    }

    const member = this.memberRepository.create({
      workspace_id: workspaceId,
      user_id: memberId,
      role,
    });

    return this.memberRepository.save(member);
  }

  async removeMember(workspaceId: string, userId: string, memberId: string) {
    const workspace = await this.findById(workspaceId);

    if (workspace.owner_id !== userId) {
      throw new ForbiddenException('Only workspace owner can remove members');
    }

    return this.memberRepository.delete({
      workspace_id: workspaceId,
      user_id: memberId,
    });
  }
}
