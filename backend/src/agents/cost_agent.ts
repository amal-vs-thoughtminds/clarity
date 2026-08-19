import { LLMProvider, LLMResult } from '../llm/base';
import { COST_SYSTEM_PROMPT } from '../prompts/cost';
import { StructuredRequirement, CostModel } from '../common/types/domain';

interface CostOrgContext {
  primaryCloud?: string;
  techStack?: string[];
}

export class CostAgent {
  constructor(private llm: LLMProvider) {}

  async generate(
    req: StructuredRequirement,
    orgContext?: CostOrgContext,
  ): Promise<LLMResult<CostModel>> {
    const primaryCloud = orgContext?.primaryCloud?.trim();
    const techStack = orgContext?.techStack?.length ? orgContext.techStack.join(', ') : '';

    const cloudContextBlock = primaryCloud
      ? `Company's declared primary cloud provider: ${primaryCloud}${
          techStack ? `\nCompany's existing tech stack: ${techStack}` : ''
        }\nEvery infrastructure line item — in "monthly_infrastructure" for EACH of the 3 scenarios, and in the top-level rollup — MUST name a real, specific ${primaryCloud} service (not a generic placeholder and not another provider's service). Set "cloud_provider" to "${primaryCloud}".`
      : `No specific cloud provider was declared for this company. Pick the single most realistic provider (AWS, Google Cloud, or Microsoft Azure) given the requirement's integrations and data sources, then use ONLY that provider's real, specific service names throughout every infrastructure line item in every scenario. Set "cloud_provider" to whichever provider you picked.`;

    const prompt = `Requirement State:\n${JSON.stringify(req, null, 2)}\n\n${cloudContextBlock}\n\nGenerate the complete CostModel JSON object.`;
    return await this.llm.generateStructured<CostModel>(
      prompt,
      COST_SYSTEM_PROMPT,
      { temperature: 0.2 }
    );
  }
}
