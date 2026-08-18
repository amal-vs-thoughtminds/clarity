import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { ResearchService } from '../research/research.service';
import { Orchestrator } from './orchestrator';
import { DiscoveryAgent } from './discovery_agent';
import { OnboardingAgent } from './onboarding_agent';

@Injectable()
export class AgentsService {
  constructor(
    private readonly llm: LlmService,
    private readonly research: ResearchService,
  ) {}

  getOrchestrator(): Orchestrator {
    return new Orchestrator(this.llm.getProvider(), this.research.getProvider());
  }

  getDiscoveryAgent(): DiscoveryAgent {
    return new DiscoveryAgent(this.llm.getProvider());
  }

  getOnboardingAgent(): OnboardingAgent {
    return new OnboardingAgent(this.llm.getProvider());
  }
}
