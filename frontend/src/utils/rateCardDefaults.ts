import { RateCardConfig, RoleRate, ScenarioStaffingModel } from '../types/rate_card.js';

export const DEFAULT_ROLE_RATES: RoleRate[] = [
  {
    id: 'lead-architect',
    role_title: 'Lead AI & Solution Architect',
    category: 'Architecture',
    onsite_day_rate: 1250,
    offshore_day_rate: 480,
    description: 'System architecture, AI pipeline design, data security model, and technical oversight.'
  },
  {
    id: 'senior-ai-engineer',
    role_title: 'Senior AI / ML & RAG Engineer',
    category: 'AI & Data',
    onsite_day_rate: 1050,
    offshore_day_rate: 420,
    description: 'Prompt orchestration, embeddings, vector indexing, fine-tuning, and model evaluations.'
  },
  {
    id: 'fullstack-dev',
    role_title: 'Senior Full-Stack & Integration Engineer',
    category: 'Full-Stack',
    onsite_day_rate: 850,
    offshore_day_rate: 340,
    description: 'Enterprise API connectors, backend services, database persistence, and business logic.'
  },
  {
    id: 'frontend-ux',
    role_title: 'Frontend & Design System Engineer',
    category: 'Frontend & UX',
    onsite_day_rate: 750,
    offshore_day_rate: 300,
    description: 'Responsive React web UI, accessible design system, state management, and real-time views.'
  },
  {
    id: 'devops-secops',
    role_title: 'DevOps, Security & Cloud Platform Engineer',
    category: 'DevOps & Security',
    onsite_day_rate: 950,
    offshore_day_rate: 380,
    description: 'Cloud infrastructure (IaC), CI/CD automation, KMS secrets, SSO/SAML, and compliance.'
  },
  {
    id: 'qa-engineer',
    role_title: 'QA Automation & Verification Engineer',
    category: 'QA & Testing',
    onsite_day_rate: 600,
    offshore_day_rate: 240,
    description: 'Automated test suites, end-to-end regression, performance load testing, and security scans.'
  },
  {
    id: 'tech-pm',
    role_title: 'Technical Project & Scrum Manager',
    category: 'Management',
    onsite_day_rate: 900,
    offshore_day_rate: 360,
    description: 'Agile sprint planning, stakeholder alignment, risk management, and delivery milestones.'
  }
];

export const DEFAULT_RATE_CARD_CONFIG: RateCardConfig = {
  currency: 'USD',
  working_hours_per_day: 8,
  roles: DEFAULT_ROLE_RATES
};

export const DEFAULT_SCENARIO_STAFFING: Record<string, ScenarioStaffingModel> = {
  'small / lean mvp': {
    scenario_name: 'Small / Lean MVP',
    estimated_weeks: 5,
    working_days: 25,
    allocations: [
      { role_id: 'lead-architect', onsite_count: 0.5, offshore_count: 0, allocation_pct: 100 },
      { role_id: 'senior-ai-engineer', onsite_count: 0, offshore_count: 0.5, allocation_pct: 100 },
      { role_id: 'fullstack-dev', onsite_count: 0, offshore_count: 1.0, allocation_pct: 100 },
      { role_id: 'frontend-ux', onsite_count: 0, offshore_count: 0.5, allocation_pct: 100 },
      { role_id: 'devops-secops', onsite_count: 0.25, offshore_count: 0, allocation_pct: 100 },
      { role_id: 'qa-engineer', onsite_count: 0, offshore_count: 0.5, allocation_pct: 100 },
      { role_id: 'tech-pm', onsite_count: 0.25, offshore_count: 0, allocation_pct: 100 }
    ]
  },
  'recommended mvp': {
    scenario_name: 'Recommended MVP',
    estimated_weeks: 10,
    working_days: 50,
    allocations: [
      { role_id: 'lead-architect', onsite_count: 1.0, offshore_count: 0, allocation_pct: 100 },
      { role_id: 'senior-ai-engineer', onsite_count: 0, offshore_count: 1.0, allocation_pct: 100 },
      { role_id: 'fullstack-dev', onsite_count: 0.5, offshore_count: 2.0, allocation_pct: 100 },
      { role_id: 'frontend-ux', onsite_count: 0, offshore_count: 1.0, allocation_pct: 100 },
      { role_id: 'devops-secops', onsite_count: 0.25, offshore_count: 0.5, allocation_pct: 100 },
      { role_id: 'qa-engineer', onsite_count: 0, offshore_count: 1.0, allocation_pct: 100 },
      { role_id: 'tech-pm', onsite_count: 0.5, offshore_count: 0, allocation_pct: 100 }
    ]
  },
  'enterprise-grade': {
    scenario_name: 'Enterprise-Grade',
    estimated_weeks: 16,
    working_days: 80,
    allocations: [
      { role_id: 'lead-architect', onsite_count: 1.5, offshore_count: 0.5, allocation_pct: 100 },
      { role_id: 'senior-ai-engineer', onsite_count: 0.5, offshore_count: 1.5, allocation_pct: 100 },
      { role_id: 'fullstack-dev', onsite_count: 1.0, offshore_count: 3.5, allocation_pct: 100 },
      { role_id: 'frontend-ux', onsite_count: 0.5, offshore_count: 1.5, allocation_pct: 100 },
      { role_id: 'devops-secops', onsite_count: 0.5, offshore_count: 1.0, allocation_pct: 100 },
      { role_id: 'qa-engineer', onsite_count: 0, offshore_count: 1.5, allocation_pct: 100 },
      { role_id: 'tech-pm', onsite_count: 1.0, offshore_count: 0.5, allocation_pct: 100 }
    ]
  }
};

const STORAGE_KEY = 'zayo_rate_card_config_v1';

export function loadRateCardConfig(): RateCardConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.roles) && parsed.roles.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load rate card config from storage:', e);
  }
  return DEFAULT_RATE_CARD_CONFIG;
}

export function saveRateCardConfig(config: RateCardConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save rate card config to storage:', e);
  }
}

export function resetRateCardConfig(): RateCardConfig {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear rate card config:', e);
  }
  return DEFAULT_RATE_CARD_CONFIG;
}
