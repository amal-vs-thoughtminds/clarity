export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMGenerateOptions {
  model?: string;
  temperature?: number;
  response_schema?: unknown;
}

export interface LLMUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface LLMResult<T> {
  data: T;
  usage: LLMUsage;
}

export abstract class LLMProvider {
  abstract providerName: string;

  abstract chat(
    messages: LLMMessage[],
    options?: LLMGenerateOptions,
  ): Promise<string>;

  abstract generateStructured<T>(
    prompt: string,
    systemPrompt: string,
    options?: LLMGenerateOptions,
  ): Promise<LLMResult<T>>;
}
