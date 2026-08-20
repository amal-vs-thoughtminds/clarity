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
        if (extracted.problem_statement) {
          updatedRequirement = { ...currentRequirement, ...extracted };
        }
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

  private calculateProgress(req: StructuredRequirement, chatTurnCount: number): DiscoveryProgress {
    const business = req.problem_statement && req.business_objective ? 100 : 50;
    const users = req.target_users && req.target_users.length > 0 ? 100 : 30;
    const data = req.data_sources && req.data_sources.length > 0 ? 100 : 40;
    const tech = req.latency_requirement || req.estimated_volume ? 90 : 30;
    const security = req.security_requirements && req.security_requirements.length > 0 ? 90 : 20;
    const commercial = req.timeline || req.budget_range ? 90 : 20;

    const avg = Math.min(100, Math.round((business + users + data + tech + security + commercial) / 6));
    const ready = avg >= 60 || chatTurnCount >= 4;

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
