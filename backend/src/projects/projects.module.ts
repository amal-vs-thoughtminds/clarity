import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Project, Membership } from '../models';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { AgentsModule } from '../agents/agents.module';
import { LlmModule } from '../llm/llm.module';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Project, Membership]),
    AgentsModule,
    LlmModule,
    CreditsModule,
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class ProjectsModule {}
