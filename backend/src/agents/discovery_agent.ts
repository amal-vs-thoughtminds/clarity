import { LLMProvider } from '../llm/base';
import { DISCOVERY_SYSTEM_PROMPT, DISCOVERY_EXTRACTION_PROMPT } from '../prompts/discovery';
import { StructuredRequirement, DiscoveryProgress, ChatMessage } from '../common/types/domain';

export class DiscoveryAgent {
  constructor(private llm: LLMProvider) {}

  async respondToUser(
    history: ChatMessage[],
    initialRequirement: string,
    currentRequirement: StructuredRequirement
  ): Promise<{
    response: string;
    updatedRequirement: StructuredRequirement;
    progress: DiscoveryProgress;
    suggestedAnswer?: string;
    suggestedQuestions?: string[];
  }> {
    const formattedMessages = [
      { role: 'system' as const, content: DISCOVERY_SYSTEM_PROMPT },
      { role: 'user' as const, content: `Initial Requirement: ${initialRequirement}` },
      ...history.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    // 1. Generate chat response
    const assistantResponse = await this.llm.chat(formattedMessages, { temperature: 0.3 });

    // 2. Extract structured requirement update and suggested answer
    let updatedRequirement = { ...currentRequirement };
    let suggestedAnswer: string | undefined = undefined;
    let suggestedQuestions: string[] = [];

    try {
      const extractionPrompt = `Conversation History:\n${history.map((m) => `${m.role}: ${m.content}`).join('\n')}\nLatest Assistant Response: ${assistantResponse}\n\nUpdate the requirement state based on new facts and generate the suggested answer.`;
      
      const { data: extracted } = await this.llm.generateStructured<
        StructuredRequirement & {
          suggested_answer?: string;
          suggested_questions?: string[];
        }
      >(extractionPrompt, DISCOVERY_EXTRACTION_PROMPT, { temperature: 0.1 });

      if (extracted) {
        // Merge field-by-field rather than gating the whole update on problem_statement
        // being present: the extractor sometimes omits a field, and the old
        // `if (extracted.problem_statement)` guard threw away every other fact it DID
        // return, which left the requirement — and the readiness score — frozen.
        updatedRequirement = this.mergeRequirement(currentRequirement, extracted);
        if (extracted.suggested_answer && extracted.suggested_answer.trim()) {
          suggestedAnswer = extracted.suggested_answer.trim();
        }
        if (Array.isArray(extracted.suggested_questions)) {
          suggestedQuestions = extracted.suggested_questions.filter(Boolean);
        }
      }
    } catch (err) {
      console.warn('Fallback to current requirement state on extraction failure:', (err as Error).message);
    }

    // 3. Compute progress completeness score across 6 categories
    const progress = this.calculateProgress(updatedRequirement, history.length);

    return {
      response: assistantResponse,
      updatedRequirement,
      progress,
      suggestedAnswer,
      suggestedQuestions,
    };
  }

  /** Every field of StructuredRequirement that the extractor is allowed to write. */
  private static readonly REQUIREMENT_KEYS: (keyof StructuredRequirement)[] = [
    'problem_statement',
    'business_objective',
    'target_users',
    'target_industry',
    'target_geography',
    'current_process',
    'pain_points',
    'desired_outcomes',
    'data_sources',
    'integrations',
    'security_requirements',
    'compliance_requirements',
    'estimated_users',
    'estimated_volume',
    'availability_requirement',
    'latency_requirement',
    'deployment_preference',
    'budget_range',
    'timeline',
    'success_metrics',
    'assumptions',
    'open_questions',
    'facts',
    'inferred',
  ];

  /**
   * Copies across only the fields the extractor actually filled in, so a turn that
   * returns nothing for a topic can't wipe a fact established on an earlier turn,
   * and non-requirement keys (suggested_answer, suggested_questions) never leak into
   * the stored requirement state.
   */
  private mergeRequirement(
    current: StructuredRequirement,
    extracted: Partial<StructuredRequirement>,
  ): StructuredRequirement {
    const merged: StructuredRequirement = { ...current };

    for (const key of DiscoveryAgent.REQUIREMENT_KEYS) {
      const value = extracted[key];
      if (value == null) continue;

      if (typeof value === 'string') {
        if (value.trim()) (merged[key] as string) = value.trim();
      } else if (Array.isArray(value)) {
        const cleaned = value
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .map((v) => v.trim());
        if (cleaned.length) (merged[key] as string[]) = Array.from(new Set(cleaned));
      }
    }

    return merged;
  }

  /** True when the user has actually supplied something for this field. */
  private static isFilled(value: unknown): boolean {
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return false;
  }

  /** Percentage of the given signals that the conversation has covered. */
  private static coverage(...signals: unknown[]): number {
    if (!signals.length) return 0;
    const hits = signals.filter((s) => DiscoveryAgent.isFilled(s)).length;
    return Math.round((hits / signals.length) * 100);
  }

  /**
   * Scores discovery coverage across six categories.
   *
   * Each category is graded on how many of its underlying fields the conversation has
   * actually covered, so the meter moves incrementally as the user answers. (It used to
   * be binary — each category was either 100 or a fixed floor — and three of the six
   * categories read fields the extraction prompt never asked the model for, so they were
   * pinned at their floor forever and the overall score could never move past ~63%.)
   */
  private calculateProgress(req: StructuredRequirement, chatTurnCount: number): DiscoveryProgress {
    const c = DiscoveryAgent.coverage;

    const business = c(req.problem_statement, req.business_objective, req.desired_outcomes, req.success_metrics);
    const users = c(req.target_users, req.estimated_users, req.current_process, req.pain_points);
    const data = c(req.data_sources, req.integrations, req.target_industry);
    const tech = c(req.estimated_volume, req.latency_requirement, req.availability_requirement, req.deployment_preference);
    const security = c(req.security_requirements, req.compliance_requirements);
    const commercial = c(req.timeline, req.budget_range, req.target_geography);

    const avg = Math.min(
      100,
      Math.round((business + users + data + tech + security + commercial) / 6),
    );
    const ready = avg >= 50 || chatTurnCount >= 4;

    return {
      overall_completeness: avg,
      business_understanding: business,
      users_and_workflow: users,
      data_and_integrations: data,
      tech_and_scale: tech,
      security_and_compliance: security,
      commercial_clarity: commercial,
      ready_to_generate: ready,
    };
  }
}
