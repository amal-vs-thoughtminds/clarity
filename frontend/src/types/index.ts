export type LLMProviderType = 'gemini' | 'openai' | 'anthropic' | 'mock';

export type RecommendationType = 
  | 'PROCEED' 
  | 'PROCEED WITH CHANGES' 
  | 'VALIDATE FIRST' 
  | 'DEFER' 
  | 'DO NOT PURSUE';

export interface StructuredRequirement {
  problem_statement: string;
  business_objective: string;
  target_users: string[];
  target_industry: string;
  target_geography: string[];
  current_process: string;
  pain_points: string[];
  desired_outcomes: string[];
  data_sources: string[];
  integrations: string[];
  security_requirements: string[];
  compliance_requirements: string[];
  estimated_users: string;
  estimated_volume: string;
  availability_requirement: string;
  latency_requirement: string;
  deployment_preference: string;
  budget_range: string;
  timeline: string;
  success_metrics: string[];
  assumptions: string[];
  open_questions: string[];
  facts: string[];
  inferred: string[];
}

export interface DiscoveryProgress {
  overall_completeness: number; // 0-100
  business_understanding: number;
  users_and_workflow: number;
  data_and_integrations: number;
  tech_and_scale: number;
  security_and_compliance: number;
  commercial_clarity: number;
  ready_to_generate: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  questions?: string[];
  suggestedAnswer?: string;
  suggestedActions?: string[];
}

export interface Persona {
  role: string;
  title: string;
  description: string;
  key_goals: string[];
  pain_points: string[];
}

export interface FunctionalRequirement {
  category: string;
  capability: string;
  description: string;
  priority: 'Must Have' | 'Should Have' | 'Nice to Have';
}

export interface AICapabilityItem {
  type: 'classification' | 'summarization' | 'generation' | 'reasoning' | 'recommendation' | 'rag' | 'extraction' | 'conversational' | 'agents' | 'workflow';
  purpose: string;
  modelType: string;
  valueAdd: string;
}

export interface RiskItem {
  description: string;
  likelihood: 'Low' | 'Medium' | 'High';
  impact: 'Low' | 'Medium' | 'High';
  mitigation: string;
}

export interface PhaseItem {
  phase: string;
  duration: string;
  objectives: string[];
  deliverables: string[];
}

export interface UseCaseDocument {
  executive_summary: {
    problem_nutshell: string;
    solution_nutshell: string;
    target_audience: string;
    expected_impact: string;
  };
  business_problem: {
    current_situation: string;
    pain_points: string[];
    inefficiencies: string;
    strategic_opportunity: string;
  };
  proposed_solution: string;
  target_users: {
    primary: string[];
    secondary: string[];
    administrators: string[];
    decision_makers: string[];
  };
  personas: Persona[];
  workflows: {
    current_state: string;
    future_state: string;
    user_journey_steps: string[];
  };
  functional_requirements: FunctionalRequirement[];
  ai_capabilities: AICapabilityItem[];
  architecture: {
    frontend: string;
    backend: string;
    ai_layer: string;
    database: string;
    integrations: string;
    security_auth: string;
    observability: string;
    mermaid_diagram: string;
  };
  data_requirements: {
    sources: string[];
    type_structure: string;
    estimated_volume: string;
    retention_policy: string;
    data_quality_notes: string;
  };
  integrations: string[];
  security_compliance: {
    authentication: string;
    authorization_rbac: string;
    encryption: string;
    audit_logging: string;
    compliance_frameworks: string[];
    regulatory_disclaimer: string;
  };
  non_functional_requirements: {
    performance: string;
    availability: string;
    scalability: string;
    latency: string;
    maintainability: string;
  };
  assumptions: string[];
  dependencies: string[];
  risks: RiskItem[];
  success_metrics: string[];
  mvp_scope: string[];
  future_enhancements: string[];
  implementation_phases: PhaseItem[];
}

export interface CostScenario {
  name: 'Small / Lean MVP' | 'Recommended MVP' | 'Enterprise-Grade' | string;
  estimated_total: number;
  duration_weeks: { min: number; max: number };
  confidence: 'Low' | 'Medium' | 'High';
  scope_summary?: string;
  workstream_breakdown: {
    workstream: string;
    person_days: number;
    blended_rate: number;
    cost: number;
    description?: string;
  }[];
  monthly_infrastructure?: MonthlyInfraCost[];
  llm_simulator_defaults?: {
    calls_per_day: number;
    avg_input_tokens: number;
    avg_output_tokens: number;
    recommended_model?: 'gpt-4o-mini' | 'gemini-flash' | 'gemini-pro' | 'gpt4o' | 'claude-sonnet';
  };
}

export interface MonthlyInfraCost {
  category: string;
  item: string;
  estimated_monthly: number;
  notes: string;
}

export interface LLMCostVariables {
  active_users: number;
  requests_per_user_per_day: number;
  avg_input_tokens: number;
  avg_output_tokens: number;
  input_cost_per_1m: number;
  output_cost_per_1m: number;
  provider_name: string;
  model_name: string;
}

export interface CostModel {
  currency: string;
  /** The single cloud provider (e.g. "AWS", "Google Cloud", "Microsoft Azure") every
   * infrastructure line item is priced against. */
  cloud_provider?: string;
  scenarios: CostScenario[];
  one_time_build_cost: { min: number; recommended: number; enterprise: number };
  monthly_infrastructure: MonthlyInfraCost[];
  total_monthly_infra_est: number;
  llm_cost_calculator: LLMCostVariables;
  estimated_monthly_llm: number;
  cost_assumptions: string[];
  cost_drivers_sensitivity: string[];
  disclaimer: string;
}

export interface ObjectionItem {
  objection: string;
  why_customer_says_it: string;
  recommended_response: string;
  proof_required: string;
}

export interface ExceptionHandlingItem {
  scenario: string;
  user_experience: string;
  system_response: string;
  fallback_escalation: string;
}

export interface SalesPlaybook {
  elevator_pitches: {
    fifteen_sec: string;
    thirty_sec: string;
    executive: string;
  };
  problem_in_customer_language: string;
  value_proposition: string;
  target_customer_profile: {
    company_type: string;
    industries: string[];
    company_size: string;
    key_buyers: string[];
    key_users: string[];
  };
  buyer_personas: {
    role: string;
    top_priority: string;
    buying_trigger: string;
    value_msg: string;
  }[];
  key_benefits: string[];
  roi_quantification_formula: {
    formula_name: string;
    expression: string;
    example_calculation: string;
  };
  sales_discovery_questions: string[];
  qualification_questions: string[];
  demo_storyline: string[];
  sales_narrative_steps: string[];
  objection_handling: ObjectionItem[];
  exception_failure_handling: ExceptionHandlingItem[];
  differentiators: {
    confirmed: string[];
    proposed: string[];
  };
  land_and_expand: {
    initial_usecase: string;
    expansion_opportunities: string[];
    adjacent_departments: string[];
  };
  packaging_tiers: {
    tier_name: string;
    target: string;
    included_features: string[];
  }[];
  pricing_model_recommendations: string[];
  proof_of_value_plan: {
    duration_weeks: number;
    scope: string;
    inputs_needed: string[];
    success_criteria: string[];
    deliverables: string[];
  };
}

export interface CompetitorItem {
  company: string;
  product: string;
  type: 'Direct' | 'Indirect' | 'Adjacent' | 'Build-in-House' | 'Incumbent';
  target_market: string;
  primary_capabilities: string[];
  strengths: string[];
  weaknesses: string[];
  pricing_approach: string;
  differentiation_vs_us: string;
  source_notes: string;
}

export interface MatrixRow {
  capability: string;
  our_solution: string;
  competitors: { name: string; score: 'Strong' | 'Partial' | 'Weak' | 'Unknown' | 'N/A'; note: string }[];
}

export interface MarketStudy {
  market_definition: string;
  market_need: string;
  technology_and_business_trends: string[];
  research_mode_notice: string; // Live research vs Model knowledge
  competitors: CompetitorItem[];
  competitive_matrix: MatrixRow[];
  white_space_opportunities: string[];
  positioning_strategy: string;
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  market_readiness_scores: {
    dimension: string;
    score: number; // 1-10
    explanation: string;
  }[];
  overall_readiness_avg: number;
  recommended_gtm_position: {
    initial_segment: string;
    initial_buyer: string;
    entry_usecase: string;
    key_message: string;
  };
}

export interface OpportunityScorecard {
  overall_score: number; // 0-100
  classification: 'Strong Opportunity' | 'Promising Opportunity' | 'Needs Refinement' | 'Weak Business Case' | 'Reconsider';
  dimension_scores: {
    dimension: string;
    score: number; // max points
    max_score: number;
    explanation: string;
  }[];
  recommendation: RecommendationType;
  recommendation_rationale: string;
  next_steps: string[];
  top_3_risks: string[];
  top_3_validations: string[];
}

export interface ExecutiveSoWhatSummary {
  opportunity_score: number;
  recommendation: RecommendationType;
  estimated_mvp_cost_range: string;
  estimated_timeline: string;
  primary_buyer: string;
  biggest_value_driver: string;
  biggest_risk: string;
  market_positioning: string;
}

export interface ProjectArtifacts {
  use_case?: UseCaseDocument;
  cost_model?: CostModel;
  sales_playbook?: SalesPlaybook;
  market_study?: MarketStudy;
  opportunity_scorecard?: OpportunityScorecard;
  executive_summary?: ExecutiveSoWhatSummary;
}

export interface OrganizationProfile {
  id: string;
  name: string;
  domain?: string;
  industry: string;
  size: string;
  tech_stack: string[];
  primary_cloud: string;
  strategic_goals: string[];
  compliance_standards: string[];
  data_maturity: 'Emerging' | 'Scaling' | 'Enterprise Advanced';
  summary: string;
  created_at: string;
  updated_at?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  full_name: string;
  role_title: string;
  organization: OrganizationProfile;
  onboarding_completed: boolean;
  created_at: string;
}

// AI TOKEN USAGE (disabled): credit wallet / token ledger contracts
// export interface CreditTransaction {
//   id: string;
//   timestamp: string;
//   action_type: 'initial_grant' | 'discovery_turn' | 'usecase_generation' | 'cost_model' | 'sales_playbook' | 'market_study' | 'opportunity_scorecard' | 'full_blueprint' | 'refill';
//   project_id?: string;
//   project_title?: string;
//   amount_deducted: number; // in USD e.g. 0.0425
//   balance_after: number;
//   input_tokens?: number;
//   output_tokens?: number;
//   model_used?: string;
//   details: string;
// }
//
// export interface CreditAccount {
//   total_granted: number; // 1.00
//   available_balance: number; // e.g. 0.9420
//   total_spent: number;
//   transactions: CreditTransaction[];
// }

/** One "task_complete" SSE event emitted as each deliverable finishes generating. */
export interface GenerationTaskEvent {
  task: 'usecase' | 'cost' | 'sales' | 'market' | 'report';
  label: string;
  success: boolean;
  // AI TOKEN USAGE (disabled): the backend no longer reports per-task spend
  // cost: number;
  // tokens: { inputTokens: number; outputTokens: number };
  // transaction: CreditTransaction | null;
}

// AI TOKEN USAGE (disabled): USD cost per unit of AI work
// /** USD cost per unit of AI work; authoritative values live on the backend (GET /api/credits/rates). */
// export interface CreditRates {
//   DISCOVERY_TURN: number;
//   USECASE_GEN: number;
//   COST_MODEL_GEN: number;
//   SALES_PLAYBOOK_GEN: number;
//   MARKET_STUDY_GEN: number;
//   SCORECARD_GEN: number;
//   FULL_BLUEPRINT_GEN: number;
//   REQUIREMENT_UPDATE: number;
// }

export interface OnboardingChatTurn {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggested_chips?: string[];
}

// AI TOKEN USAGE (disabled): per-project credit/token spend summary
// export interface ProjectCreditUsage {
//   total_spent: number;
//   discovery_spent: number;
//   generation_spent: number;
//   operations_count: number;
//   last_operation_cost?: number;
//   last_operation_time?: string;
// }

export interface Project {
  id: string;
  title: string;
  initial_requirement: string;
  status: 'draft' | 'discovering' | 'discovery_completed' | 'generating' | 'completed' | 'failed';
  provider_used: LLMProviderType;
  model_used: string;
  created_at: string;
  updated_at: string;
  requirement_state: StructuredRequirement;
  discovery_progress: DiscoveryProgress;
  chat_history: ChatMessage[];
  artifacts: ProjectArtifacts;
  // AI TOKEN USAGE (disabled)
  // credit_usage?: ProjectCreditUsage;
}

