import { LLMProvider } from '../llm/base';
import { ONBOARDING_SYSTEM_PROMPT, ONBOARDING_EXTRACTION_PROMPT } from '../prompts/onboarding';
import { OrganizationProfile, OnboardingChatTurn } from '../common/types/domain';

export interface OnboardingAgentResult {
  response: string;
  updatedProfile: Partial<OrganizationProfile>;
  suggestedChips: string[];
  completeness: number;
  readyToLaunch: boolean;
}

export class OnboardingAgent {
  constructor(private llm: LLMProvider) {}

  async respondToUser(
    history: OnboardingChatTurn[],
    userName: string,
    currentProfile: Partial<OrganizationProfile>
  ): Promise<OnboardingAgentResult> {
    const formattedMessages = [
      { role: 'system' as const, content: `${ONBOARDING_SYSTEM_PROMPT}\nUser's Name: ${userName}` },
      ...history.map((m) => ({
        role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
        content: m.content,
      })),
    ];

    // 1. Generate chat response
    let assistantResponse = '';
    try {
      assistantResponse = await this.llm.chat(formattedMessages, { temperature: 0.3 });
    } catch (err) {
      console.warn('LLM chat error in onboarding:', (err as Error).message);
      assistantResponse = `Great to have you onboard, ${userName}! Tell me about your organization name, industry, and the core cloud stack or strategic AI use cases you're planning.`;
    }

    // 2. Extract structured profile
    let extracted: any = {};
    try {
      const extractionPrompt = `Conversation History:\n${history.map((m) => `${m.role}: ${m.content}`).join('\n')}\nLatest Assistant Response: ${assistantResponse}\n\nCurrent Organization Draft: ${JSON.stringify(currentProfile)}\n\nExtract and return the structured organization profile updates and 3-4 clickable suggestion chips.`;
      const result = await this.llm.generateStructured<any>(
        extractionPrompt,
        ONBOARDING_EXTRACTION_PROMPT,
        { temperature: 0.1 }
      );
      extracted = result.data;
    } catch (err) {
      console.warn('Onboarding extraction fallback:', (err as Error).message);
      extracted = this.fallbackExtraction(history, currentProfile);
    }

    const completeness = Math.min(100, Math.max(25, Number(extracted?.onboarding_completeness) || this.computeCompleteness(currentProfile, history.length)));
    const readyToLaunch = Boolean(extracted?.ready_to_launch) || completeness >= 70 || history.length >= 4;

    const suggestedChips = Array.isArray(extracted?.suggested_chips) && extracted.suggested_chips.length > 0
      ? extracted.suggested_chips
      : this.getDefaultChips(history.length);

    const updatedProfile: Partial<OrganizationProfile> = {
      ...currentProfile,
      name: extracted?.name || currentProfile.name,
      domain: extracted?.domain || currentProfile.domain,
      industry: extracted?.industry || currentProfile.industry,
      size: extracted?.size || currentProfile.size,
      primary_cloud: extracted?.primary_cloud || currentProfile.primary_cloud,
      tech_stack: extracted?.tech_stack?.length
        ? extracted.tech_stack
        : currentProfile.tech_stack || [],
      strategic_goals: extracted?.strategic_goals?.length
        ? extracted.strategic_goals
        : currentProfile.strategic_goals || [],
      compliance_standards: extracted?.compliance_standards?.length
        ? extracted.compliance_standards
        : currentProfile.compliance_standards || [],
      data_maturity:
        (extracted?.data_maturity as OrganizationProfile['data_maturity']) ||
        currentProfile.data_maturity,
      summary: extracted?.summary || currentProfile.summary,
    };

    return {
      response: assistantResponse,
      updatedProfile,
      suggestedChips,
      completeness,
      readyToLaunch,
    };
  }

  private computeCompleteness(profile: Partial<OrganizationProfile>, turns: number): number {
    let score = 25;
    if (profile.name) score += 20;
    if (profile.industry) score += 15;
    if (profile.tech_stack && profile.tech_stack.length > 0) score += 15;
    if (profile.strategic_goals && profile.strategic_goals.length > 0) score += 15;
    if (profile.compliance_standards && profile.compliance_standards.length > 0) score += 10;
    score += Math.min(25, turns * 10);
    return Math.min(100, score);
  }

  private getDefaultChips(turns: number): string[] {
    if (turns <= 1) {
      return [
        'Enterprise SaaS • B2B Cloud',
        'FinTech & Banking',
        'Healthcare & Life Sciences',
        'Manufacturing & Supply Chain',
      ];
    } else if (turns === 2) {
      return [
        'AWS + Kubernetes + Snowflake',
        'Hybrid Multi-Cloud (AWS & GCP)',
        'Azure Enterprise + Databricks',
        'On-prem + Private Cloud',
      ];
    } else if (turns === 3) {
      return [
        'Automate Incident Response & Ticket Routing',
        'Predictive Churn Prevention & Retention',
        'Document Intelligence / RAG Search',
        'Sales & Quoting Automation',
      ];
    }
    return [
      'SOC2 Type II + ISO 27001',
      'HIPAA Compliant',
      'GDPR & CCPA',
      'PCI-DSS',
    ];
  }

  private fallbackExtraction(
    history: OnboardingChatTurn[],
    current: Partial<OrganizationProfile>,
  ): Partial<OrganizationProfile> {
    return { ...current };
  }
}
