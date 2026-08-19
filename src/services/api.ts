import {
  Project,
  StructuredRequirement,
  OnboardingChatTurn,
  OrganizationProfile,
  CreditAccount,
  CreditRates,
  GenerationTaskEvent,
} from '../types/index.js';
import { apiFetch, getAccessToken, getApiBaseUrl } from './http.js';

/** Parses a `text/event-stream` body into discrete {event, data} frames as they arrive. */
async function readSSE(
  body: ReadableStream<Uint8Array>,
  onFrame: (event: string, data: string) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex: number;
    while ((sepIndex = buffer.indexOf('\n\n')) !== -1) {
      const rawFrame = buffer.slice(0, sepIndex);
      buffer = buffer.slice(sepIndex + 2);

      let event = 'message';
      const dataLines: string[] = [];
      for (const line of rawFrame.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
      }
      if (dataLines.length > 0) onFrame(event, dataLines.join('\n'));
    }
  }
}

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

  /**
   * Same as generateDeliverables, but streamed: onTaskComplete fires live as each
   * deliverable finishes (with its own cost), instead of waiting ~90s for one response.
   */
  async generateDeliverablesStream(
    id: string,
    type:
      | 'usecase'
      | 'cost'
      | 'sales'
      | 'market'
      | 'scorecard'
      | 'report'
      | 'all' = 'all',
    onTaskComplete: (event: GenerationTaskEvent) => void,
  ): Promise<Project> {
    const backendType = type === 'scorecard' ? 'report' : type;
    const token = getAccessToken();

    const res = await fetch(`${getApiBaseUrl()}/api/projects/${id}/generate/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ type: backendType }),
    });

    if (!res.ok || !res.body) {
      let message = `Request failed (${res.status})`;
      try {
        const data = await res.json();
        message = data.message || data.error || message;
      } catch {
        // ignore
      }
      throw new Error(message);
    }

    let finalProject: Project | null = null;
    let streamError: string | null = null;

    await readSSE(res.body, (event, data) => {
      if (event === 'task_complete') {
        onTaskComplete(JSON.parse(data) as GenerationTaskEvent);
      } else if (event === 'done') {
        finalProject = JSON.parse(data) as Project;
      } else if (event === 'error') {
        streamError = JSON.parse(data)?.message || 'Generation failed';
      }
    });

    if (streamError) throw new Error(streamError);
    if (!finalProject) throw new Error('Generation stream ended without a result');
    return finalProject;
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
