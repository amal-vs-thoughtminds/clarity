import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import type { Response } from 'express';
import { Project } from '../models/project.model';
import { Membership } from '../models/membership.model';
import { Organization } from '../models/organization.model';
import { AgentsService } from '../agents/agents.service';
import { LlmService } from '../llm/llm.service';
// AI TOKEN USAGE (disabled)
// import { CreditsService, CREDIT_RATES, computeUsageCost } from '../credits/credits.service';
import { DeliverableTask } from '../agents/orchestrator';
import { LLMUsage } from '../llm/base';
import {
  ChatMessage,
  Project as DomainProject,
  StructuredRequirement,
} from '../common/types/domain';

// AI TOKEN USAGE (disabled): pre-flight credit estimate per deliverable task.
// Was used to gate whether a generation run was worth starting before real usage was known.
// const TASK_COST_ESTIMATE: Record<DeliverableTask, number> = {
//   usecase: CREDIT_RATES.USECASE_GEN,
//   cost: CREDIT_RATES.COST_MODEL_GEN,
//   sales: CREDIT_RATES.SALES_PLAYBOOK_GEN,
//   market: CREDIT_RATES.MARKET_STUDY_GEN,
//   report: CREDIT_RATES.SCORECARD_GEN,
// };

const TASK_LABEL: Record<DeliverableTask, string> = {
  usecase: 'Use Case Blueprint',
  cost: 'Cost Model & ROI',
  sales: 'Sales Playbook',
  market: 'Market Intelligence',
  report: 'Opportunity Scorecard',
};

// AI TOKEN USAGE (disabled): credit-ledger action type per deliverable task
// const TASK_ACTION_TYPE: Record<DeliverableTask, string> = {
//   usecase: 'usecase_generation',
//   cost: 'cost_model',
//   sales: 'sales_playbook',
//   market: 'market_study',
//   report: 'opportunity_scorecard',
// };

function emptyRequirement(requirement: string): StructuredRequirement {
  return {
    problem_statement: requirement.trim(),
    business_objective: '',
    target_users: [],
    target_industry: '',
    target_geography: [],
    current_process: '',
    pain_points: [],
    desired_outcomes: [],
    data_sources: [],
    integrations: [],
    security_requirements: [],
    compliance_requirements: [],
    estimated_users: '',
    estimated_volume: '',
    availability_requirement: '',
    latency_requirement: '',
    deployment_preference: '',
    budget_range: '',
    timeline: '',
    success_metrics: [],
    assumptions: [],
    open_questions: [],
    facts: [requirement.trim()],
    inferred: [],
  };
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project) private readonly projectModel: typeof Project,
    @InjectModel(Membership)
    private readonly membershipModel: typeof Membership,
    @InjectModel(Organization)
    private readonly orgModel: typeof Organization,
    private readonly agents: AgentsService,
    private readonly llm: LlmService,
    // AI TOKEN USAGE (disabled)
    // private readonly credits: CreditsService,
  ) {}

  /** The org's declared cloud/tech preferences, threaded into cost generation so
   * infrastructure line items name real services for the provider this customer
   * actually uses instead of generic placeholder naming. */
  private async getOrgCloudContext(organizationId: string) {
    const org = await this.orgModel.findByPk(organizationId);
    return {
      primaryCloud: org?.primaryCloud || undefined,
      techStack: org?.techStack || [],
    };
  }

  private async assertOrgMember(userId: string, organizationId: string) {
    const m = await this.membershipModel.findOne({
      where: { userId, organizationId },
    });
    if (!m) {
      throw new ForbiddenException('Not a member of this organization');
    }
    return m;
  }

  private toDomain(p: Project): DomainProject {
    return {
      id: p.id,
      title: p.title,
      initial_requirement: p.initialRequirement,
      status: p.status as DomainProject['status'],
      provider_used: (p.providerUsed as any) || 'openai',
      model_used: p.modelUsed,
      created_at: p.createdAt?.toISOString?.() || new Date().toISOString(),
      updated_at: p.updatedAt?.toISOString?.() || new Date().toISOString(),
      requirement_state: p.requirementState as unknown as StructuredRequirement,
      discovery_progress: p.discoveryProgress as any,
      // Clone rather than alias the model's JSON columns: callers push/assign into
      // these in place before calling row.update(...), and Sequelize can't detect a
      // "change" on a JSON value that was mutated in place (it's the same reference
      // it already has), so the write would silently never hit the database.
      chat_history: Array.isArray(p.chatHistory)
        ? ([...p.chatHistory] as unknown as ChatMessage[])
        : ([] as ChatMessage[]),
      artifacts: p.artifacts ? ({ ...(p.artifacts as any) }) : ({} as any),
      // AI TOKEN USAGE (disabled): per-project credit/token spend summary
      // credit_usage: p.creditUsage as any,
    };
  }

  async list(userId: string, organizationId: string) {
    await this.assertOrgMember(userId, organizationId);
    const rows = await this.projectModel.findAll({
      where: { organizationId, createdByUserId: userId },
      order: [['updatedAt', 'DESC']],
    });
    return rows.map((p) => this.toDomain(p));
  }

  async get(userId: string, organizationId: string, id: string) {
    await this.assertOrgMember(userId, organizationId);
    const p = await this.projectModel.findOne({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!p) throw new NotFoundException('Project not found');
    return this.toDomain(p);
  }

  async create(
    userId: string,
    organizationId: string,
    requirement: string,
    title?: string,
  ) {
    await this.assertOrgMember(userId, organizationId);
    if (!requirement?.trim()) {
      throw new BadRequestException('One-line requirement is required');
    }

    const projectTitle =
      title ||
      requirement.slice(0, 50) + (requirement.length > 50 ? '...' : '');

    const chatHistory: ChatMessage[] = [
      {
        id: 'msg_1',
        role: 'user',
        content: requirement.trim(),
        timestamp: new Date().toISOString(),
      },
    ];

    let requirementState = emptyRequirement(requirement);
    let discoveryProgress = {
      overall_completeness: 20,
      business_understanding: 40,
      users_and_workflow: 10,
      data_and_integrations: 10,
      tech_and_scale: 10,
      security_and_compliance: 10,
      commercial_clarity: 10,
      ready_to_generate: false,
    };

    try {
      const discovery = this.agents.getDiscoveryAgent();
      const result = await discovery.respondToUser(
        chatHistory,
        requirement.trim(),
        requirementState,
      );
      chatHistory.push({
        id: 'msg_2',
        role: 'assistant',
        content: result.response,
        timestamp: new Date().toISOString(),
        suggestedAnswer: result.suggestedAnswer,
        questions: result.suggestedQuestions?.length ? result.suggestedQuestions : undefined,
      });
      requirementState = result.updatedRequirement;
      discoveryProgress = result.progress;
    } catch (err) {
      chatHistory.push({
        id: 'msg_2',
        role: 'assistant',
        content:
          'Welcome to Discovery! To tailor your solution blueprint, could you share more about your target users and key business goals?',
        timestamp: new Date().toISOString(),
        suggestedAnswer: 'We are targeting internal enterprise teams to automate core workflows and reduce manual operational overhead.',
      });
    }

    const row = await this.projectModel.create({
      title: projectTitle,
      initialRequirement: requirement.trim(),
      status: 'discovering',
      providerUsed: 'openai',
      modelUsed: this.llm.getModel(),
      requirementState,
      discoveryProgress,
      chatHistory,
      artifacts: {},
      organizationId,
      createdByUserId: userId,
    });

    return this.toDomain(row);
  }

  async sendDiscoveryMessage(
    userId: string,
    organizationId: string,
    id: string,
    message: string,
  ) {
    await this.assertOrgMember(userId, organizationId);
    if (!message?.trim()) {
      throw new BadRequestException('Message content is required');
    }

    const row = await this.projectModel.findOne({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!row) throw new NotFoundException('Project not found');

    // AI TOKEN USAGE (disabled): discovery turns are no longer gated on credit balance
    // if (!(await this.credits.hasEnough(userId, CREDIT_RATES.DISCOVERY_TURN))) {
    //   throw new BadRequestException('Insufficient AI credit balance');
    // }

    const domain = this.toDomain(row);
    domain.chat_history.push({
      id: `msg_${Date.now()}_u`,
      role: 'user',
      content: message.trim(),
      timestamp: new Date().toISOString(),
    });

    const discovery = this.agents.getDiscoveryAgent();
    const result = await discovery.respondToUser(
      domain.chat_history,
      domain.initial_requirement,
      domain.requirement_state,
    );

    // AI TOKEN USAGE (disabled): no credit deduction for a discovery turn
    // await this.credits.deduct({
    //   userId,
    //   amount: CREDIT_RATES.DISCOVERY_TURN,
    //   actionType: 'discovery_turn',
    //   projectId: id,
    //   details: 'Discovery conversation turn',
    //   modelUsed: this.llm.getModel(),
    // });

    domain.chat_history.push({
      id: `msg_${Date.now()}_a`,
      role: 'assistant',
      content: result.response,
      timestamp: new Date().toISOString(),
      suggestedAnswer: result.suggestedAnswer,
      questions: result.suggestedQuestions?.length ? result.suggestedQuestions : undefined,
    });
    domain.requirement_state = result.updatedRequirement;
    domain.discovery_progress = result.progress;

    await row.update({
      chatHistory: domain.chat_history as any,
      requirementState: domain.requirement_state as any,
      discoveryProgress: domain.discovery_progress as any,
    });

    return this.toDomain(row);
  }

  async updateRequirement(
    userId: string,
    organizationId: string,
    id: string,
    body: Partial<StructuredRequirement>,
  ) {
    await this.assertOrgMember(userId, organizationId);
    const row = await this.projectModel.findOne({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!row) throw new NotFoundException('Project not found');

    const next = { ...(row.requirementState as object), ...body };
    await row.update({ requirementState: next });
    return this.toDomain(row);
  }

  async generate(
    userId: string,
    organizationId: string,
    id: string,
    type: 'usecase' | 'cost' | 'sales' | 'market' | 'report' | 'all' = 'all',
  ) {
    await this.assertOrgMember(userId, organizationId);

    // AI TOKEN USAGE (disabled): flat credit price per deliverable type
    // const costMap: Record<string, number> = {
    //   usecase: CREDIT_RATES.USECASE_GEN,
    //   cost: CREDIT_RATES.COST_MODEL_GEN,
    //   sales: CREDIT_RATES.SALES_PLAYBOOK_GEN,
    //   market: CREDIT_RATES.MARKET_STUDY_GEN,
    //   report: CREDIT_RATES.SCORECARD_GEN,
    //   all: CREDIT_RATES.FULL_BLUEPRINT_GEN,
    // };

    const row = await this.projectModel.findOne({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!row) throw new NotFoundException('Project not found');

    // AI TOKEN USAGE (disabled): generation is no longer gated on credit balance
    // const generationCost = costMap[type] ?? CREDIT_RATES.FULL_BLUEPRINT_GEN;
    // if (!(await this.credits.hasEnough(userId, generationCost))) {
    //   throw new BadRequestException('Insufficient AI credit balance');
    // }

    const orgContext = await this.getOrgCloudContext(organizationId);
    const orchestrator = this.agents.getOrchestrator();
    const updated = await orchestrator.generateDeliverable(
      this.toDomain(row),
      type,
      undefined,
      orgContext,
    );

    // AI TOKEN USAGE (disabled): no credit deduction for deliverable generation
    // await this.credits.deduct({
    //   userId,
    //   amount: generationCost,
    //   actionType:
    //     type === 'all' ? 'full_blueprint' : (`${type}_generation` as string),
    //   projectId: id,
    //   details: `Generate deliverable: ${type}`,
    //   modelUsed: this.llm.getModel(),
    // });

    await row.update({
      artifacts: updated.artifacts as any,
      status: updated.status,
    });

    return this.toDomain(row);
  }

  /**
   * Same generation as generate(), but streamed over SSE: the independent agents
   * (usecase/cost/sales/market) run concurrently, and a "task_complete" event fires
   * the instant each one finishes, instead of making the caller wait ~90s for one
   * lump response.
   *
   * AI TOKEN USAGE (disabled): this stream used to deduct credits per task, priced
   * from that task's actual token usage against the model's real per-token rate.
   */
  async generateStream(
    userId: string,
    organizationId: string,
    id: string,
    type: 'usecase' | 'cost' | 'sales' | 'market' | 'report' | 'all' = 'all',
    res: Response,
  ) {
    await this.assertOrgMember(userId, organizationId);

    // AI TOKEN USAGE (disabled): pre-flight credit estimate for this run
    // const estimatedCost =
    //   type === 'all'
    //     ? CREDIT_RATES.FULL_BLUEPRINT_GEN
    //     : TASK_COST_ESTIMATE[type as DeliverableTask] ?? CREDIT_RATES.FULL_BLUEPRINT_GEN;

    const row = await this.projectModel.findOne({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!row) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Project not found' }));
      return;
    }

    // AI TOKEN USAGE (disabled): streamed generation is no longer gated on credit balance
    // if (!(await this.credits.hasEnough(userId, estimatedCost))) {
    //   res.writeHead(400, { 'Content-Type': 'application/json' });
    //   res.end(JSON.stringify({ message: 'Insufficient AI credit balance' }));
    //   return;
    // }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    const send = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const model = this.llm.getModel();
    const orgContext = await this.getOrgCloudContext(organizationId);

    try {
      const orchestrator = this.agents.getOrchestrator();
      const updated = await orchestrator.generateDeliverable(
        this.toDomain(row),
        type,
        async (task, success, _usage: LLMUsage) => {
          // AI TOKEN USAGE (disabled): the per-task credit deduction that used to run here.
          // const amount = success ? computeUsageCost(model, _usage) : 0;
          // let transaction = null;
          // let taskSucceeded = success;
          //
          // if (success && amount > 0) {
          //   try {
          //     transaction = await this.credits.deduct({
          //       userId,
          //       amount,
          //       actionType: TASK_ACTION_TYPE[task],
          //       projectId: id,
          //       details: `Generate deliverable: ${TASK_LABEL[task]} (${_usage.inputTokens + _usage.outputTokens} tokens)`,
          //       modelUsed: model,
          //       inputTokens: _usage.inputTokens,
          //       outputTokens: _usage.outputTokens,
          //     });
          //   } catch (err) {
          //     // Don't let a mid-stream billing failure discard already-completed sibling
          //     // tasks — report this one task as failed and keep the run going.
          //     taskSucceeded = false;
          //     console.error(`Credit deduction failed for task ${task}:`, err);
          //   }
          // }

          send('task_complete', {
            task,
            label: TASK_LABEL[task],
            success,
            // AI TOKEN USAGE (disabled): token counts and dollar cost are no longer reported
            // tokens: _usage,
            // cost: transaction ? amount : 0,
            // transaction,
          });
        },
        orgContext,
      );

      await row.update({
        artifacts: updated.artifacts as any,
        status: updated.status,
      });

      send('done', this.toDomain(row));
    } catch (err) {
      send('error', { message: (err as Error).message || 'Generation failed' });
    } finally {
      res.end();
    }
  }

  async duplicate(userId: string, organizationId: string, id: string) {
    await this.assertOrgMember(userId, organizationId);
    const original = await this.projectModel.findOne({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!original) throw new NotFoundException('Project not found');

    const copy = await this.projectModel.create({
      title: `${original.title} (Copy)`,
      initialRequirement: original.initialRequirement,
      status: original.status,
      providerUsed: original.providerUsed,
      modelUsed: original.modelUsed,
      requirementState: original.requirementState,
      discoveryProgress: original.discoveryProgress,
      chatHistory: original.chatHistory,
      artifacts: original.artifacts,
      organizationId,
      createdByUserId: userId,
    });

    return this.toDomain(copy);
  }

  async remove(userId: string, organizationId: string, id: string) {
    await this.assertOrgMember(userId, organizationId);
    const deleted = await this.projectModel.destroy({
      where: { id, organizationId, createdByUserId: userId },
    });
    if (!deleted) throw new NotFoundException('Project not found');
    return { success: true, message: 'Project deleted' };
  }
}
