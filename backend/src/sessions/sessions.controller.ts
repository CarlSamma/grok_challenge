import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateSessionDto, UpdateSessionDto } from './dto/session.dto';

@Controller('api/sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  async create(
    @Request() req,
    @Body() createSessionDto: CreateSessionDto,
  ) {
    return this.sessionsService.create(req.user.id, createSessionDto);
  }

  @Get()
  async findByWorkspace(
    @Request() req,
    @Query('workspace_id') workspaceId: string,
  ) {
    return this.sessionsService.findByWorkspace(workspaceId, req.user.id);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.sessionsService.findById(id);
  }

  @Get(':id/transcript')
  async getTranscript(@Param('id') id: string) {
    return this.sessionsService.getTranscript(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateSessionDto: UpdateSessionDto,
  ) {
    return this.sessionsService.update(id, req.user.id, updateSessionDto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req) {
    return this.sessionsService.delete(id, req.user.id);
  }
}
