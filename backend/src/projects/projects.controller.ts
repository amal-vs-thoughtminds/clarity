import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrgMemberGuard } from '../common/guards/org-member.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('projects')
@UseGuards(JwtAuthGuard, OrgMemberGuard)
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.projects.list(user.userId, user.organizationId!);
  }

  @Get(':id')
  getOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.projects.get(user.userId, user.organizationId!, id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() body: { requirement: string; title?: string },
  ) {
    return this.projects.create(
      user.userId,
      user.organizationId!,
      body.requirement,
      body.title,
    );
  }

  @Post(':id/discovery/message')
  discoveryMessage(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { message: string },
  ) {
    return this.projects.sendDiscoveryMessage(
      user.userId,
      user.organizationId!,
      id,
      body.message,
    );
  }

  @Put(':id/requirement')
  updateRequirement(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.projects.updateRequirement(
      user.userId,
      user.organizationId!,
      id,
      body as any,
    );
  }

  @Post(':id/generate')
  generate(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { type?: string },
  ) {
    return this.projects.generate(
      user.userId,
      user.organizationId!,
      id,
      (body.type || 'all') as any,
    );
  }

  @Post(':id/generate/stream')
  generateStream(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { type?: string },
    @Res() res: Response,
  ) {
    return this.projects.generateStream(
      user.userId,
      user.organizationId!,
      id,
      (body.type || 'all') as any,
      res,
    );
  }

  @Post(':id/duplicate')
  duplicate(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.projects.duplicate(user.userId, user.organizationId!, id);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.projects.remove(user.userId, user.organizationId!, id);
  }
}
