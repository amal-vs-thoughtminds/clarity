import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module';
import { ResearchModule } from '../research/research.module';
import { AgentsService } from './agents.service';

@Module({
  imports: [LlmModule, ResearchModule],
  providers: [AgentsService],
  exports: [AgentsService],
})
export class AgentsModule {}
