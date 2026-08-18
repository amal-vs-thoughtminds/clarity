import {
  UserAccount,
  OrganizationProfile,
  OnboardingChatTurn,
} from '../types/index.js';
import { apiFetch, getAccessToken, setAccessToken } from './http.js';

type AuthListener = (user: UserAccount | null) => void;
const listeners: Set<AuthListener> = new Set();

function notify(user: UserAccount | null) {
  listeners.forEach((fn) => fn(user));
}

function mapOrg(org: any): OrganizationProfile | null {
  if (!org) return null;
  return {
    id: org.id,
    name: org.name,
    domain: org.domain || undefined,
    industry: org.industry || '',
    size: org.size || '',
    tech_stack: org.tech_stack || [],
    primary_cloud: org.primary_cloud || '',
    strategic_goals: org.strategic_goals || [],
    compliance_standards: org.compliance_standards || [],
    data_maturity: org.data_maturity || 'Emerging',
    summary: org.summary || '',
    created_at: org.created_at || new Date().toISOString(),
    updated_at: org.updated_at,
  };
}

function mapUser(payload: any): UserAccount | null {
  if (!payload?.user) return null;
  const org = mapOrg(payload.organization);
  if (!org && payload.needsOrganization) {
    return {
      id: payload.user.id,
      email: payload.user.email,
      full_name: payload.user.full_name,
      role_title: payload.user.role_title || '',
      organization: {
        id: '',
        name: '',
        industry: '',
        size: '',
        tech_stack: [],
        primary_cloud: '',
        strategic_goals: [],
        compliance_standards: [],
        data_maturity: 'Emerging',
        summary: '',
        created_at: new Date().toISOString(),
      },
      onboarding_completed: false,
      created_at: payload.user.created_at,
    };
  }
  if (!org) return null;
  return {
    id: payload.user.id,
    email: payload.user.email,
    full_name: payload.user.full_name,
    role_title: payload.user.role_title || '',
    organization: org,
    onboarding_completed: Boolean(payload.user.onboarding_completed),
    created_at: payload.user.created_at,
  };
}

let cached: { payload: any; user: UserAccount | null } | null = null;

export const authService = {
  getAccessToken,

  subscribe(listener: AuthListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getUser(): UserAccount | null {
    return cached?.user || null;
  },

  getNeedsOrganization(): boolean {
    return Boolean(cached?.payload?.needsOrganization);
  },

  async bootstrap(): Promise<UserAccount | null> {
    const token = getAccessToken();
    if (!token) {
      cached = null;
      notify(null);
      return null;
    }
    try {
      const payload = await apiFetch('/api/auth/me');
      if (payload.accessToken) setAccessToken(payload.accessToken);
      const user = mapUser(payload);
      cached = { payload, user };
      notify(user);
      return user;
    } catch {
      setAccessToken(null);
      cached = null;
      notify(null);
      return null;
    }
  },

  async signUp(params: {
    full_name: string;
    email: string;
    password: string;
    role_title?: string;
  }): Promise<{ user: UserAccount | null; needsOrganization: boolean }> {
    const payload = await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        fullName: params.full_name,
        email: params.email,
        password: params.password,
        roleTitle: params.role_title,
      }),
    });
    setAccessToken(payload.accessToken);
    const user = mapUser(payload);
    cached = { payload, user };
    notify(user);
    return { user, needsOrganization: Boolean(payload.needsOrganization) };
  },

  async signIn(params: {
    email: string;
    password: string;
  }): Promise<{ user: UserAccount | null; needsOrganization: boolean }> {
    const payload = await apiFetch('/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    setAccessToken(payload.accessToken);
    const user = mapUser(payload);
    cached = { payload, user };
    notify(user);
    return { user, needsOrganization: Boolean(payload.needsOrganization) };
  },

  async createOrganization(input: {
    name: string;
    websiteUrl?: string;
    industry?: string;
    size?: string;
    techStack?: string[];
    primaryCloud?: string;
    strategicGoals?: string[];
    complianceStandards?: string[];
    dataMaturity?: string;
    summary?: string;
    domain?: string;
  }): Promise<UserAccount> {
    const payload = await apiFetch('/api/organizations', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    if (payload.accessToken) setAccessToken(payload.accessToken);
    const me = await apiFetch('/api/auth/me');
    if (me.accessToken) setAccessToken(me.accessToken);
    const user = mapUser(me);
    cached = { payload: me, user };
    notify(user);
    if (!user) throw new Error('Failed to load user after org creation');
    return user;
  },

  async enrichOrganization(params: { name?: string; websiteUrl?: string }) {
    return apiFetch('/api/organizations/enrich', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async addMember(organizationId: string, email: string, role?: 'ADMIN' | 'MEMBER') {
    return apiFetch(`/api/organizations/${organizationId}/members`, {
      method: 'POST',
      body: JSON.stringify({ email, role: role || 'MEMBER' }),
    });
  },

  async listMembers(organizationId: string) {
    return apiFetch(`/api/organizations/${organizationId}/members`);
  },

  async updateOrganization(
    updates: Partial<OrganizationProfile> & { websiteUrl?: string },
  ): Promise<UserAccount> {
    const user = this.getUser();
    if (!user?.organization?.id) throw new Error('No organization');
    const org = await apiFetch(`/api/organizations/${user.organization.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: updates.name,
        websiteUrl: updates.websiteUrl || updates.domain,
        domain: updates.domain,
        industry: updates.industry,
        size: updates.size,
        techStack: updates.tech_stack,
        primaryCloud: updates.primary_cloud,
        strategicGoals: updates.strategic_goals,
        complianceStandards: updates.compliance_standards,
        dataMaturity: updates.data_maturity,
        summary: updates.summary,
      }),
    });
    const next: UserAccount = {
      ...user,
      organization: mapOrg(org)!,
      onboarding_completed: true,
    };
    cached = {
      payload: { ...(cached?.payload || {}), organization: org, user: next },
      user: next,
    };
    notify(next);
    return next;
  },

  async completeOnboarding(
    finalOrg?: Partial<OrganizationProfile>,
  ): Promise<UserAccount> {
    if (finalOrg && Object.keys(finalOrg).length > 0) {
      return this.updateOrganization(finalOrg);
    }
    const user = this.getUser();
    if (!user) throw new Error('No active user');
    const next = { ...user, onboarding_completed: true };
    cached = { payload: cached?.payload, user: next };
    notify(next);
    return next;
  },

  logout() {
    setAccessToken(null);
    cached = null;
    notify(null);
  },
};

export type { OnboardingChatTurn };
