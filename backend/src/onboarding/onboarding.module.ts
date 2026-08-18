import { Module } from '@nestjs/common';
import { AgentsModule } from '../agents/agents.module';
import { OnboardingController } from './onboarding.controller';

@Module({
  imports: [AgentsModule],
  controllers: [OnboardingController],
})
export class OnboardingModule {}
