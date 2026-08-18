import OpenAI from 'openai';
import { LLMProvider, LLMMessage, LLMGenerateOptions } from './base';

export class OpenAIProvider extends LLMProvider {
  public providerName = 'openai';
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey: string, model: string = 'gpt-4o-mini') {
    super();
    if (!apiKey) {
      throw new Error(
        'OPENAI_API_KEY is required. Set it in backend/.env — mock LLM providers are disabled.',
      );
    }
    this.client = new OpenAI({ apiKey });
    this.defaultModel = model;
  }

  async chat(
    messages: LLMMessage[],
    options?: LLMGenerateOptions,
  ): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: options?.model || this.defaultModel,
      temperature: options?.temperature ?? 0.2,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });
    return response.choices[0]?.message?.content || '';
  }

  async generateStructured<T>(
    prompt: string,
    systemPrompt: string,
    options?: LLMGenerateOptions,
  ): Promise<T> {
    const response = await this.client.chat.completions.create({
      model: options?.model || this.defaultModel,
      temperature: options?.temperature ?? 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `${systemPrompt}\n\nAlways respond with valid JSON only.`,
        },
        { role: 'user', content: prompt },
      ],
    });

    const raw = response.choices[0]?.message?.content || '{}';
    return this.parseJSON<T>(raw);
  }

  private parseJSON<T>(text: string): T {
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
    return JSON.parse(cleaned) as T;
  }
}
