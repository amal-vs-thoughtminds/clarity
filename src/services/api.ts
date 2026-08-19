import {
  Project,
  StructuredRequirement,
  OnboardingChatTurn,
  OrganizationProfile,
  CreditAccount,
  CreditRates,
} from '../types/index.js';
import { apiFetch } from './http.js';

export const api = {
  async getHealth() {
    return apiFetch('/api/health');
  },

  async getConfig() {
    return apiFetch('/api/config');
  },

  async sendOnboardingMessage(params: {
    history: OnboardingChatTurn[];
    user_name: string;
    organization_draft: Partial<OrganizationProfile>;
  }): Promise<{
    response: string;
    updatedProfile: Partial<OrganizationProfile>;
    suggestedChips: string[];
    completeness: number;
    readyToLaunch: boolean;
  }> {
    return apiFetch('/api/onboarding/message', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async getCredits(): Promise<CreditAccount> {
    return apiFetch('/api/credits');
  },

  async getCreditRates(): Promise<CreditRates> {
    return apiFetch('/api/credits/rates');
  },

  async refillCredits(amount: number): Promise<CreditAccount> {
    return apiFetch('/api/credits/refill', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  },

  async getProjects(): Promise<Project[]> {
    return apiFetch('/api/projects');
  },

  async getProject(id: string): Promise<Project> {
    return apiFetch(`/api/projects/${id}`);
  },

  async createProject(requirement: string, title?: string): Promise<Project> {
    return apiFetch('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ requirement, title }),
    });
  },

  async sendDiscoveryMessage(id: string, message: string): Promise<Project> {
    return apiFetch(`/api/projects/${id}/discovery/message`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  async updateRequirement(
    id: string,
    requirementState: Partial<StructuredRequirement>,
  ): Promise<Project> {
    return apiFetch(`/api/projects/${id}/requirement`, {
      method: 'PUT',
      body: JSON.stringify(requirementState),
    });
  },

  async generateDeliverables(
    id: string,
    type:
      | 'usecase'
      | 'cost'
      | 'sales'
      | 'market'
      | 'scorecard'
      | 'report'
      | 'all' = 'all',
  ): Promise<Project> {
    // Backend only recognizes 'report' for the synthesis/scorecard step.
    const backendType = type === 'scorecard' ? 'report' : type;
    return apiFetch(`/api/projects/${id}/generate`, {
      method: 'POST',
      body: JSON.stringify({ type: backendType }),
    });
  },

  async getSuggestions(organizationId: string): Promise<string[]> {
    const result = await apiFetch(`/api/organizations/${organizationId}/suggestions`);
    return Array.isArray(result?.suggestions) ? result.suggestions : [];
  },

  async duplicateProject(id: string): Promise<Project> {
    return apiFetch(`/api/projects/${id}/duplicate`, {
      method: 'POST',
    });
  },

  async deleteProject(id: string): Promise<{ success: boolean }> {
    return apiFetch(`/api/projects/${id}`, {
      method: 'DELETE',
    });
  },
};
