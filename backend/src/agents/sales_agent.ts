import { LLMProvider, LLMResult } from '../llm/base';
import { SALES_SYSTEM_PROMPT } from '../prompts/sales';
import { StructuredRequirement, SalesPlaybook } from '../common/types/domain';

export class SalesAgent {
  constructor(private llm: LLMProvider) {}

  async generate(req: StructuredRequirement): Promise<LLMResult<SalesPlaybook>> {
    const prompt = `Requirement State:
${JSON.stringify(req, null, 2)}

Domain Focus: ${req.target_industry || 'Enterprise SaaS'}
Problem Statement: ${req.problem_statement || 'Operational inefficiencies and lack of AI workflow automation'}
Business Objective: ${req.business_objective || 'Modernize workflows and increase productivity with measurable ROI'}
Target Personas: ${(req.target_users || []).join(', ') || 'Business Leaders, Operational Leads, and End Users'}
Key Integrations: ${(req.integrations || []).join(', ') || 'Enterprise Cloud & Data Systems'}

Generate the complete SalesPlaybook JSON object strictly adhering to the schema.`;

    try {
      const result = await this.llm.generateStructured<any>(
        prompt,
        SALES_SYSTEM_PROMPT,
        { temperature: 0.2 }
      );

      return { data: this.normalizeSalesPlaybook(result.data, req), usage: result.usage };
    } catch (err) {
      console.warn('SalesAgent LLM generation failed or returned partial structure, generating tailored synthesis fallback:', err);
      return { data: this.generateTailoredFallback(req), usage: { inputTokens: 0, outputTokens: 0 } };
    }
  }

  private normalizeSalesPlaybook(data: any, req: StructuredRequirement): SalesPlaybook {
    if (!data || typeof data !== 'object') {
      return this.generateTailoredFallback(req);
    }

    const pitches = data.elevator_pitches || data.elevatorPitches || {};
    const problem = data.problem_in_customer_language || data.problemInCustomerLanguage || req.problem_statement || 'Manual processes lead to operational delay and high administrative burden.';
    const valueProp = data.value_proposition || data.valueProposition || req.business_objective || 'Automate complex operational workflows with enterprise-grade AI intelligence.';
    const tcp = data.target_customer_profile || data.targetCustomerProfile || {};
    const personas = Array.isArray(data.buyer_personas || data.buyerPersonas) ? (data.buyer_personas || data.buyerPersonas) : [];
    const benefits = Array.isArray(data.key_benefits || data.keyBenefits) ? (data.key_benefits || data.keyBenefits) : [];
    const roi = data.roi_quantification_formula || data.roiQuantificationFormula || {};
    const discoveryQ = Array.isArray(data.sales_discovery_questions || data.salesDiscoveryQuestions) ? (data.sales_discovery_questions || data.salesDiscoveryQuestions) : [];
    const qualQ = Array.isArray(data.qualification_questions || data.qualificationQuestions) ? (data.qualification_questions || data.qualificationQuestions) : [];
    const demo = Array.isArray(data.demo_storyline || data.demoStoryline) ? (data.demo_storyline || data.demoStoryline) : [];
    const narrative = Array.isArray(data.sales_narrative_steps || data.salesNarrativeSteps) ? (data.sales_narrative_steps || data.salesNarrativeSteps) : [];
    const objections = Array.isArray(data.objection_handling || data.objectionHandling) ? (data.objection_handling || data.objectionHandling) : [];
    const exceptions = Array.isArray(data.exception_failure_handling || data.exceptionFailureHandling) ? (data.exception_failure_handling || data.exceptionFailureHandling) : [];
    const diffs = data.differentiators || {};
    const landExpand = data.land_and_expand || data.landAndExpand || {};
    const tiers = Array.isArray(data.packaging_tiers || data.packagingTiers) ? (data.packaging_tiers || data.packagingTiers) : [];
    const pricing = Array.isArray(data.pricing_model_recommendations || data.pricingModelRecommendations) ? (data.pricing_model_recommendations || data.pricingModelRecommendations) : [];
    const pov = data.proof_of_value_plan || data.proofOfValuePlan || {};

    const fallback = this.generateTailoredFallback(req);

    return {
      elevator_pitches: {
        fifteen_sec: pitches.fifteen_sec || pitches.fifteenSec || fallback.elevator_pitches.fifteen_sec,
        thirty_sec: pitches.thirty_sec || pitches.thirtySec || fallback.elevator_pitches.thirty_sec,
        executive: pitches.executive || fallback.elevator_pitches.executive,
      },
      problem_in_customer_language: problem,
      value_proposition: valueProp,
      target_customer_profile: {
        company_type: tcp.company_type || tcp.companyType || fallback.target_customer_profile.company_type,
        industries: Array.isArray(tcp.industries) && tcp.industries.length > 0 ? tcp.industries : fallback.target_customer_profile.industries,
        company_size: tcp.company_size || tcp.companySize || fallback.target_customer_profile.company_size,
        key_buyers: Array.isArray(tcp.key_buyers || tcp.keyBuyers) && (tcp.key_buyers || tcp.keyBuyers).length > 0 ? (tcp.key_buyers || tcp.keyBuyers) : fallback.target_customer_profile.key_buyers,
        key_users: Array.isArray(tcp.key_users || tcp.keyUsers) && (tcp.key_users || tcp.keyUsers).length > 0 ? (tcp.key_users || tcp.keyUsers) : fallback.target_customer_profile.key_users,
      },
      buyer_personas: personas.length > 0 ? personas : fallback.buyer_personas,
      key_benefits: benefits.length > 0 ? benefits : fallback.key_benefits,
      roi_quantification_formula: {
        formula_name: roi.formula_name || roi.formulaName || fallback.roi_quantification_formula.formula_name,
        expression: roi.expression || fallback.roi_quantification_formula.expression,
        example_calculation: roi.example_calculation || roi.exampleCalculation || fallback.roi_quantification_formula.example_calculation,
      },
      sales_discovery_questions: discoveryQ.length > 0 ? discoveryQ : fallback.sales_discovery_questions,
      qualification_questions: qualQ.length > 0 ? qualQ : fallback.qualification_questions,
      demo_storyline: demo.length > 0 ? demo : fallback.demo_storyline,
      sales_narrative_steps: narrative.length > 0 ? narrative : fallback.sales_narrative_steps,
      objection_handling: objections.length > 0 ? objections : fallback.objection_handling,
      exception_failure_handling: exceptions.length > 0 ? exceptions : fallback.exception_failure_handling,
      differentiators: {
        confirmed: Array.isArray(diffs.confirmed) && diffs.confirmed.length > 0 ? diffs.confirmed : fallback.differentiators.confirmed,
        proposed: Array.isArray(diffs.proposed) && diffs.proposed.length > 0 ? diffs.proposed : fallback.differentiators.proposed,
      },
      land_and_expand: {
        initial_usecase: landExpand.initial_usecase || landExpand.initialUsecase || fallback.land_and_expand.initial_usecase,
        expansion_opportunities: Array.isArray(landExpand.expansion_opportunities || landExpand.expansionOpportunities) ? (landExpand.expansion_opportunities || landExpand.expansionOpportunities) : fallback.land_and_expand.expansion_opportunities,
        adjacent_departments: Array.isArray(landExpand.adjacent_departments || landExpand.adjacentDepartments) ? (landExpand.adjacent_departments || landExpand.adjacentDepartments) : fallback.land_and_expand.adjacent_departments,
      },
      packaging_tiers: tiers.length > 0 ? tiers : fallback.packaging_tiers,
      pricing_model_recommendations: pricing.length > 0 ? pricing : fallback.pricing_model_recommendations,
      proof_of_value_plan: {
        duration_weeks: pov.duration_weeks || pov.durationWeeks || 4,
        scope: pov.scope || fallback.proof_of_value_plan.scope,
        inputs_needed: Array.isArray(pov.inputs_needed || pov.inputsNeeded) ? (pov.inputs_needed || pov.inputsNeeded) : fallback.proof_of_value_plan.inputs_needed,
        success_criteria: Array.isArray(pov.success_criteria || pov.successCriteria) ? (pov.success_criteria || pov.successCriteria) : fallback.proof_of_value_plan.success_criteria,
        deliverables: Array.isArray(pov.deliverables) ? pov.deliverables : fallback.proof_of_value_plan.deliverables,
      },
    };
  }

  private generateTailoredFallback(req: StructuredRequirement): SalesPlaybook {
    const problem = req.problem_statement || 'Operational bottlenecks and manual data handling lead to elevated operational costs and delays.';
    const objective = req.business_objective || 'Deploy an enterprise AI solution to automate core workflows, improve accuracy, and accelerate decision-making.';
    const industry = req.target_industry || 'Enterprise Technology & Telecom';
    const users = Array.isArray(req.target_users) && req.target_users.length > 0 ? req.target_users : ['Operations Directors', 'Technical Leads', 'System Administrators'];
    const integrations = Array.isArray(req.integrations) && req.integrations.length > 0 ? req.integrations : ['Core Enterprise Database', 'CRM & Ticket Systems', 'Cloud Identity Provider'];

    const primaryUser = users[0] || 'Enterprise Operator';
    const secondaryUser = users[1] || 'Department Lead';
    const primaryIntegration = integrations[0] || 'Enterprise Systems';

    return {
      elevator_pitches: {
        fifteen_sec: `Our AI-powered solution automates ${problem.slice(0, 90).toLowerCase()}... delivering instant insights and measurable operational savings in under 30 days.`,
        thirty_sec: `Modern enterprises struggle with ${problem.slice(0, 110).toLowerCase()}. Our AI solution integrates directly with ${primaryIntegration} to automate complex workflows, empowering ${primaryUser}s to eliminate manual overhead and reduce operational cycle time by up to 40%.`,
        executive: `We partner with executive leaders in ${industry} to solve ${problem.slice(0, 100).toLowerCase()}. By combining domain-specific reasoning, secure RAG integration with ${primaryIntegration}, and proactive automation, our platform yields a 3.5x+ Year-1 ROI with an accelerated 4-week Proof-of-Value.`
      },
      problem_in_customer_language: `We spend too much manual effort dealing with ${problem.slice(0, 120).toLowerCase()}, resulting in friction across teams and delays in customer delivery.`,
      value_proposition: objective,
      target_customer_profile: {
        company_type: `Mid-to-Large Enterprise (${industry})`,
        industries: [industry, 'Telecommunications & Fiber Networks', 'Enterprise Cloud & SaaS', 'Financial & Infrastructure Services'],
        company_size: '$50M - $1B+ Revenue / 250 - 10,000+ Employees',
        key_buyers: ['VP of Technology / CIO', 'Chief Operating Officer', 'VP of Infrastructure & Operations', 'Head of Business Transformation'],
        key_users: users
      },
      buyer_personas: [
        {
          role: 'Executive Decision Maker (CIO / VP)',
          top_priority: 'Accelerate digital transformation, reduce operational risk, and ensure SOC 2 data security.',
          buying_trigger: 'Budget cycle priority on AI modernization and operational cost efficiency.',
          value_msg: `Delivers enterprise-grade architecture with zero data training risk and sub-90-day time-to-value.`
        },
        {
          role: `Operations Lead (${primaryUser})`,
          top_priority: 'Eliminate repetitive manual tasks and resolve bottlenecks faster with high accuracy.',
          buying_trigger: 'Team burnout, SLA breach penalties, or high ticket/case turnaround backlog.',
          value_msg: `Automates end-to-end processing with automated validation and human-in-the-loop oversight.`
        },
        {
          role: 'Security & Compliance Officer (CISO / IT Admin)',
          top_priority: 'Data privacy, RBAC role segmentation, encrypted transit/rest, and audit traceability.',
          buying_trigger: 'Mandatory security audit or cloud vendor risk assessment review.',
          value_msg: 'Fully compliant zero-trust deployment with tenant-isolated data access and immutable logs.'
        }
      ],
      key_benefits: [
        `Up to 45% reduction in manual processing cycle time across ${primaryUser} workflows`,
        `Direct bi-directional synchronization with ${integrations.slice(0, 2).join(' and ')}`,
        '99.9% uptime SLA with human-in-the-loop review guardrails for zero-hallucination confidence',
        'Over 3.5x quantifiable ROI within 12 months of production deployment'
      ],
      roi_quantification_formula: {
        formula_name: 'Operational Efficiency & Cost Avoidance Value Model',
        expression: 'Annual Net Value ($) = (Hours Saved per Week x 52 Weeks x Blended Hourly Rate x Team Size) + Cost of Error Avoidance - Solution TCO',
        example_calculation: `For a 50-person operational team saving 6 hours/week at $75/hr blended rate: Annual Savings = 50 x 6 x 52 x $75 = $1,170,000 gross annual savings vs. $115,000 initial build investment.`
      },
      sales_discovery_questions: [
        `How does your team currently manage ${problem.slice(0, 70).toLowerCase()}?`,
        `What tools or systems currently host the core data (e.g., ${integrations.join(', ')})?`,
        `What is the estimated cost or delay incurred when workflow bottlenecks occur today?`,
        `Who are the primary internal stakeholders evaluated on resolving these operational KPIs?`
      ],
      qualification_questions: [
        `Do you have active access to API credentials or data feeds for ${primaryIntegration}?`,
        `Is there an executive sponsor (VP/C-level) assigned to sponsor this AI initiative?`,
        `What timeline is your team targeting for a production pilot (e.g., 30 to 60 days)?`
      ],
      demo_storyline: [
        `1. Context Overview: Showcase the high-level executive dashboard summarizing active pipeline volume and bottleneck alerts.`,
        `2. Ingestion & Reasoning: Ingest a live operational record from ${primaryIntegration} and demonstrate sub-second AI classification.`,
        `3. Agent Intelligence: Show the AI Agent synthesizing context, highlighting critical anomalies, and drafting the recommended action.`,
        `4. Human-in-the-Loop: Operator reviews the confidence score and clicks "Approve Workflow Action".`,
        `5. Audit & Telemetry: View the live audit trail and updated status automatically synchronized back to ${primaryIntegration}.`
      ],
      sales_narrative_steps: [
        'Step 1: Unpack the hidden friction and labor cost in current legacy manual workflows.',
        'Step 2: Demonstrate why generic LLMs fail without domain RAG and enterprise system connectors.',
        'Step 3: Walk through the live solution prototype tailored to their specific data formats.',
        'Step 4: Present the tailored bottom-up ROI model calibrated to their team size and volume.',
        'Step 5: Agree on a scoped 4-week Proof-of-Value (PoV) with predefined success metrics.'
      ],
      objection_handling: [
        {
          objection: 'Our data is sensitive and cannot be exposed to public AI models.',
          why_customer_says_it: 'Enterprise security, compliance, and confidentiality requirements.',
          recommended_response: 'Our architecture utilizes dedicated enterprise endpoints where customer data is processed in-memory with zero data retention and never used to train base foundation models.',
          proof_required: 'SOC 2 Type II compliance attestation and architectural zero-data-retention diagram.'
        },
        {
          objection: 'We have an internal engineering team that wants to build this in-house.',
          why_customer_says_it: 'Desire for customization and perceived cost savings.',
          recommended_response: 'Building in-house takes 6-9 months and distracts engineers from core product development. Our solution provides a production-ready solution within 4 weeks with ongoing SLA maintenance.',
          proof_required: 'Build vs. Buy Total Cost of Ownership (TCO) breakdown comparison.'
        },
        {
          objection: 'What happens if the AI makes a mistake or hallucinates?',
          why_customer_says_it: 'Risk aversion regarding operational accuracy.',
          recommended_response: 'Every automated action includes confidence scoring and customizable human-in-the-loop review thresholds, ensuring zero unsupervised critical actions without approval.',
          proof_required: 'Interactive confidence score threshold configuration demo.'
        }
      ],
      exception_failure_handling: [
        {
          scenario: `${primaryIntegration} API temporary outage or network latency spike`,
          user_experience: 'Warning banner in UI showing cached data with background sync indicator.',
          system_response: 'Requests queue automatically into an exponential backoff retry buffer.',
          fallback_escalation: 'Dispatches automated alert to system administrator after 3 failed attempts.'
        },
        {
          scenario: 'Unusual or ambiguous input data schema',
          user_experience: 'Record is flagged with an orange "Needs Operator Review" badge.',
          system_response: 'AI confidence score drops below 0.70, pausing automatic execution.',
          fallback_escalation: 'Routes directly to designated specialist queue for one-click manual triage.'
        }
      ],
      differentiators: {
        confirmed: [
          `Turnkey integration tailored to ${integrations.slice(0, 2).join(' and ')}`,
          'Zero-data-training enterprise privacy and encryption standards',
          'Sub-second latency with human-in-the-loop safety guardrails'
        ],
        proposed: [
          'Multi-modal automated telemetry and anomaly forecasting',
          'Autonomous self-healing integration connectors'
        ]
      },
      land_and_expand: {
        initial_usecase: `Core automated workflow resolution for ${primaryUser}s.`,
        expansion_opportunities: [
          'Rollout to adjacent regional and global operating teams',
          'Integrate multi-tier analytics and predictive capacity modeling',
          'Automated supplier and third-party partner integration'
        ],
        adjacent_departments: ['Network Engineering', 'Customer Experience & Success', 'Financial Operations & Billing']
      },
      packaging_tiers: [
        {
          tier_name: 'Pilot / Starter Tier',
          target: 'Single department or regional team launching initial AI automation',
          included_features: [
            `Core connector to ${primaryIntegration}`,
            `Up to 25 active ${primaryUser} seats`,
            'Standard business hours support',
            'Pre-configured AI agent workflow'
          ]
        },
        {
          tier_name: 'Professional / Scale Tier',
          target: 'Multi-team operational rollout with advanced telemetry',
          included_features: [
            `Full bi-directional integration with ${integrations.join(', ')}`,
            'Up to 150 active seats with Role-Based Access Control',
            'Customizable confidence thresholds & human-in-the-loop queues',
            '24/7 priority support with 99.9% uptime SLA'
          ]
        },
        {
          tier_name: 'Enterprise / Custom Tier',
          target: 'Global enterprise deployment with dedicated tenancy',
          included_features: [
            'Unlimited user seats and custom ERP/telecom connectors',
            'Dedicated single-tenant cloud deployment / VPC peering',
            'Custom fine-tuned domain models and vector indexing',
            'Designated Technical Account Manager & SOC 2 compliance package'
          ]
        }
      ],
      pricing_model_recommendations: [
        'Annual platform subscription + Per active operator seat / month',
        'Tiered volume pricing based on monthly automated transaction volume'
      ],
      proof_of_value_plan: {
        duration_weeks: 4,
        scope: `Connect sample historical data from ${primaryIntegration} and validate AI accuracy on 100 benchmark operational scenarios.`,
        inputs_needed: [
          `Sample data export or test API access credentials for ${primaryIntegration}`,
          `List of top 3 target KPI benchmarks defined by ${primaryUser} leads`
        ],
        success_criteria: [
          'Achieve > 90% accuracy in automated classification and reasoning',
          'Demonstrate > 35% time savings in pilot user workflow trials'
        ],
        deliverables: [
          'Executive Proof-of-Value Findings & Performance Summary Report',
          'Final Production Rollout Blueprint and Board Investment Deck'
        ]
      }
    };
  }
}

