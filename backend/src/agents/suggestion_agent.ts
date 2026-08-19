import { LLMProvider } from '../llm/base';
import { SUGGESTION_SYSTEM_PROMPT } from '../prompts/suggestions';

interface SuggestionOrgProfile {
  industry?: string | null;
  size?: string | null;
  primary_cloud?: string | null;
  tech_stack?: string[] | null;
  strategic_goals?: string[] | null;
  compliance_standards?: string[] | null;
  summary?: string | null;
}

const FALLBACK_SUGGESTIONS = [
  'Build an AI assistant that helps our sales team prepare for customer meetings.',
  'I want an AI solution that automatically reviews customer support tickets and identifies customers likely to churn.',
  'Automate invoice extraction, three-way matching, and anomaly detection for enterprise accounts payable.',
  'Create an AI-powered regulatory compliance review tool for medical device submission documents.',
  'Summarize and triage inbound incident tickets, routing each to the right on-call team automatically.',
];

export class SuggestionAgent {
  constructor(private llm: LLMProvider) {}

  async generateForOrganization(
    profile: SuggestionOrgProfile,
  ): Promise<string[]> {
    const prompt = `Company profile:
Industry: ${profile.industry || 'unknown'}
Size: ${profile.size || 'unknown'}
Primary cloud: ${profile.primary_cloud || 'unknown'}
Tech stack: ${(profile.tech_stack || []).join(', ') || 'unknown'}
Strategic goals: ${(profile.strategic_goals || []).join(', ') || 'unknown'}
Compliance standards: ${(profile.compliance_standards || []).join(', ') || 'none specified'}
Summary: ${profile.summary || 'none'}

Generate 5 tailored sample enterprise AI use case requirements for this company.`;

    try {
      const result = await this.llm.generateStructured<{
        suggestions?: string[];
      }>(prompt, SUGGESTION_SYSTEM_PROMPT, { temperature: 0.6 });

      const suggestions = Array.isArray(result.data?.suggestions)
        ? result.data.suggestions.filter(
            (s): s is string => typeof s === 'string' && s.trim().length > 0,
          )
        : [];

      return suggestions.length >= 3
        ? suggestions.slice(0, 5)
        : FALLBACK_SUGGESTIONS;
    } catch (err) {
      console.warn('Suggestion generation fallback:', (err as Error).message);
      return FALLBACK_SUGGESTIONS;
    }
  }
}
