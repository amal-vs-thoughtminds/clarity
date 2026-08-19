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

CRITICAL: score every dimension yourself from the specific requirement, cost, and timeline data above.
The numbers in the schema below are placeholders showing SHAPE ONLY, not a template to reuse — copying
them verbatim (especially overall_score/opportunity_score) is a scoring error. Two different use cases
should essentially never land on the same overall_score; if your first instinct is 78, recheck against
the actual data_and_integrations readiness, urgency, and feasibility of THIS requirement instead. Score
all 8 dimensions listed in the system prompt (not just one). Base "estimated_mvp_cost_range" on the real
recommendedCost value provided above (e.g. ±15%), not on the illustrative range shown below.

Format required — the numbers below (score of 64, cost range) are an ARBITRARY worked example only,
purely to show that overall_score must equal the sum of the 8 dimension scores and that the cost range
must derive from recommendedCost above. Recompute every number from THIS requirement; do not output 64,
78, or "$90K-$140K" unless your own analysis genuinely lands there:
{
  "scorecard": {
    "overall_score": 64,
    "classification": "Needs Refinement",
    "dimension_scores": [
      { "dimension": "Business Value", "score": 14, "max_score": 20, "explanation": "..." },
      { "dimension": "Urgency", "score": 9, "max_score": 15, "explanation": "..." },
      { "dimension": "Feasibility", "score": 11, "max_score": 15, "explanation": "..." },
      { "dimension": "Data Readiness", "score": 8, "max_score": 15, "explanation": "..." },
      { "dimension": "Time to Value", "score": 6, "max_score": 10, "explanation": "..." },
      { "dimension": "Differentiation", "score": 7, "max_score": 10, "explanation": "..." },
      { "dimension": "Market Opportunity", "score": 6, "max_score": 10, "explanation": "..." },
      { "dimension": "Sales Readiness", "score": 3, "max_score": 5, "explanation": "..." }
    ],
    "recommendation": "VALIDATE FIRST",
    "recommendation_rationale": "...",
    "next_steps": ["..."],
    "top_3_risks": ["..."],
    "top_3_validations": ["..."]
  },
  "execSummary": {
    "opportunity_score": 64,
    "recommendation": "VALIDATE FIRST",
    "estimated_mvp_cost_range": "must be computed from the real recommendedCost value above, e.g. that value ±15%",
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
