import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Project, Membership, Organization } from '../models';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { AgentsModule } from '../agents/agents.module';
import { LlmModule } from '../llm/llm.module';
// AI TOKEN USAGE (disabled)
// import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Project, Membership, Organization]),
    AgentsModule,
    LlmModule,
    // AI TOKEN USAGE (disabled)
    // CreditsModule,
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class ProjectsModule {}
