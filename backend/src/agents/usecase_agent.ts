import { LLMProvider, LLMResult } from '../llm/base';
import { USECASE_SYSTEM_PROMPT } from '../prompts/usecase';
import { StructuredRequirement, UseCaseDocument } from '../common/types/domain';

export class UseCaseAgent {
  constructor(private llm: LLMProvider) {}

  async generate(req: StructuredRequirement): Promise<LLMResult<UseCaseDocument>> {
    const prompt = `Requirement State:\n${JSON.stringify(req, null, 2)}\n\nGenerate the complete UseCaseDocument JSON object.`;
    return await this.llm.generateStructured<UseCaseDocument>(
      prompt,
      USECASE_SYSTEM_PROMPT,
      { temperature: 0.2 }
    );
  }
}
