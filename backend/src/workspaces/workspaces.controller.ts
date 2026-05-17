import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto/workspace.dto';

@Controller('api/workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  async create(@Request() req, @Body() createWorkspaceDto: CreateWorkspaceDto) {
    return this.workspacesService.create(req.user.id, createWorkspaceDto);
  }

  @Get()
  async findByUser(@Request() req) {
    return this.workspacesService.findByUser(req.user.id);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.workspacesService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
  ) {
    return this.workspacesService.update(id, req.user.id, updateWorkspaceDto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req) {
    return this.workspacesService.delete(id, req.user.id);
  }

  @Post(':workspaceId/members')
  async addMember(
    @Param('workspaceId') workspaceId: string,
    @Request() req,
    @Body() body: { user_id: string; role: string },
  ) {
    return this.workspacesService.addMember(
      workspaceId,
      req.user.id,
      body.user_id,
      body.role as 'admin' | 'analyst' | 'viewer',
    );
  }

  @Delete(':workspaceId/members/:memberId')
  async removeMember(
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
    @Request() req,
  ) {
    return this.workspacesService.removeMember(
      workspaceId,
      req.user.id,
      memberId,
    );
  }
}
