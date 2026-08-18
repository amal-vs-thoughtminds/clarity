import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller()
export class HealthController {
  constructor(private readonly config: ConfigService) {}

  @Get('health')
  health() {
    const apiKey = this.config.get<string>('openai.apiKey');
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      llm_provider: 'openai',
      has_openai_key: Boolean(apiKey),
      model: this.config.get<string>('openai.model') || 'gpt-4o-mini',
      research_provider: this.config.get<string>('research.provider'),
    };
  }

  @Get('config')
  configEndpoint() {
    const apiKey = this.config.get<string>('openai.apiKey');
    return {
      llm_provider: 'openai',
      has_openai_key: Boolean(apiKey),
      has_gemini_key: false,
      model: this.config.get<string>('openai.model') || 'gpt-4o-mini',
      currency: this.config.get<string>('defaults.currency') || 'USD',
      default_hourly_rate:
        this.config.get<number>('defaults.hourlyRate') || 75,
    };
  }
}
