import { LLMProvider, LLMResult } from '../llm/base';
import { COST_SYSTEM_PROMPT } from '../prompts/cost';
import { StructuredRequirement, CostModel } from '../common/types/domain';

export class CostAgent {
  constructor(private llm: LLMProvider) {}

  async generate(req: StructuredRequirement): Promise<LLMResult<CostModel>> {
    const prompt = `Requirement State:\n${JSON.stringify(req, null, 2)}\n\nGenerate the complete CostModel JSON object.`;
    return await this.llm.generateStructured<CostModel>(
      prompt,
      COST_SYSTEM_PROMPT,
      { temperature: 0.2 }
    );
  }
}
