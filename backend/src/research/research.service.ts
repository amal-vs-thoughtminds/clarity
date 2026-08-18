import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ResearchProvider } from './base';
import { WebResearchProvider } from './web-research.provider';

@Injectable()
export class ResearchService {
  private provider: WebResearchProvider;

  constructor(private readonly config: ConfigService) {
    const mode =
      this.config.get<'tavily' | 'serper' | 'scrape'>('research.provider') ||
      'tavily';
    this.provider = new WebResearchProvider(
      mode,
      this.config.get<string>('research.tavilyApiKey'),
      this.config.get<string>('research.serperApiKey'),
    );
  }

  getProvider(): ResearchProvider {
    return this.provider;
  }

  getWebProvider(): WebResearchProvider {
    return this.provider;
  }
}
