import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AgentsService } from '../agents/agents.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';

@Controller('onboarding')
@UseGuards(JwtAuthGuard)
export class OnboardingController {
  constructor(private readonly agents: AgentsService) {}

  @Post('message')
  async message(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      history?: unknown[];
      user_name?: string;
      organization_draft?: Record<string, unknown>;
    },
  ) {
    const agent = this.agents.getOnboardingAgent();
    return agent.respondToUser(
      (body.history as any) || [],
      body.user_name || user.email,
      body.organization_draft || {},
    );
  }
}
