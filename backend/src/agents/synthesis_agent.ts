import { LLMProvider, LLMResult } from '../llm/base';
import { SYNTHESIS_SYSTEM_PROMPT } from '../prompts/synthesis';
import { StructuredRequirement, OpportunityScorecard, ExecutiveSoWhatSummary, UseCaseDocument, CostModel, SalesPlaybook, MarketStudy } from '../common/types/domain';

export class SynthesisAgent {
  constructor(private llm: LLMProvider) {}

  async generate(
    req: StructuredRequirement,
    artifacts: {
      useCase?: UseCaseDocument;
      costModel?: CostModel;
      salesPlaybook?: SalesPlaybook;
      marketStudy?: MarketStudy;
    }
  ): Promise<LLMResult<{ scorecard: OpportunityScorecard; execSummary: ExecutiveSoWhatSummary }>> {
    const rawScenarios = artifacts.costModel?.scenarios;
    const scenariosList = Array.isArray(rawScenarios)
      ? rawScenarios
      : (typeof rawScenarios === 'object' && rawScenarios ? Object.values(rawScenarios) : []);
    const recommendedCost = (scenariosList as any[]).find((s) => s?.name?.toLowerCase().includes('recommended'))?.estimated_total
      || artifacts.costModel?.one_time_build_cost?.recommended;

    const prompt = `Requirement State:\n${JSON.stringify(req, null, 2)}\n\nGenerated Artifacts Summary:\n${JSON.stringify(
      {
        solution: artifacts.useCase?.executive_summary,
        recommendedCost,
        timeline: artifacts.useCase?.implementation_phases,
        primaryBuyer: artifacts.salesPlaybook?.target_customer_profile?.key_buyers?.[0],
      },
      null,
      2
    )}\n\nGenerate the OpportunityScorecard and ExecutiveSoWhatSummary JSON.
Format required:
{
  "scorecard": {
    "overall_score": 78,
    "classification": "Promising Opportunity",
    "dimension_scores": [
      { "dimension": "Business Value", "score": 18, "max_score": 20, "explanation": "..." }
    ],
    "recommendation": "PROCEED WITH CHANGES",
    "recommendation_rationale": "...",
    "next_steps": ["..."],
    "top_3_risks": ["..."],
    "top_3_validations": ["..."]
  },
  "execSummary": {
    "opportunity_score": 78,
    "recommendation": "PROCEED WITH CHANGES",
    "estimated_mvp_cost_range": "$90K-$140K",
    "estimated_timeline": "10-14 weeks",
    "primary_buyer": "VP Customer Success",
    "biggest_value_driver": "Reduced customer churn",
    "biggest_risk": "Data privacy & API limits",
    "market_positioning": "Niche AI Retention Engine"
  }
}`;

    return await this.llm.generateStructured<{
      scorecard: OpportunityScorecard;
      execSummary: ExecutiveSoWhatSummary;
    }>(prompt, SYNTHESIS_SYSTEM_PROMPT, { temperature: 0.2 });
  }
}
