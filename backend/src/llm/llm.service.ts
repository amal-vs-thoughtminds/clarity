import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LLMProvider } from './base';
import { OpenAIProvider } from './openai.provider';

@Injectable()
export class LlmService {
  private provider: LLMProvider;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('openai.apiKey') || '';
    const model = this.config.get<string>('openai.model') || 'gpt-4o-mini';
    this.provider = new OpenAIProvider(apiKey, model);
  }

  getProvider(): LLMProvider {
    return this.provider;
  }

  getModel(): string {
    return this.config.get<string>('openai.model') || 'gpt-4o-mini';
  }
}
