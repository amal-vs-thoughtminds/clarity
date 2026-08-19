import { LLMProvider, LLMUsage } from '../llm/base';
import { ResearchProvider } from '../research/base';
import { DiscoveryAgent } from './discovery_agent';
import { UseCaseAgent } from './usecase_agent';
import { CostAgent } from './cost_agent';
import { SalesAgent } from './sales_agent';
import { MarketAgent } from './market_agent';
import { SynthesisAgent } from './synthesis_agent';
import { Project } from '../common/types/domain';

export type DeliverableTask = 'usecase' | 'cost' | 'sales' | 'market' | 'report';
export type TaskCompleteHandler = (
  task: DeliverableTask,
  success: boolean,
  usage: LLMUsage,
) => void | Promise<void>;

export interface OrgCloudContext {
  primaryCloud?: string;
  techStack?: string[];
}

const ZERO_USAGE: LLMUsage = { inputTokens: 0, outputTokens: 0 };

export class Orchestrator {
  private discoveryAgent: DiscoveryAgent;
  private useCaseAgent: UseCaseAgent;
  private costAgent: CostAgent;
  private salesAgent: SalesAgent;
  private marketAgent: MarketAgent;
  private synthesisAgent: SynthesisAgent;

  constructor(llm: LLMProvider, research: ResearchProvider) {
    this.discoveryAgent = new DiscoveryAgent(llm);
    this.useCaseAgent = new UseCaseAgent(llm);
    this.costAgent = new CostAgent(llm);
    this.salesAgent = new SalesAgent(llm);
    this.marketAgent = new MarketAgent(llm, research);
    this.synthesisAgent = new SynthesisAgent(llm);
  }

  getDiscoveryAgent() {
    return this.discoveryAgent;
  }

  async generateDeliverable(
    project: Project,
    type: 'usecase' | 'cost' | 'sales' | 'market' | 'report' | 'all',
    onTaskComplete?: TaskCompleteHandler,
    orgContext?: OrgCloudContext,
  ): Promise<Project> {
    const updatedProject: Project = { ...project, status: 'generating' };
    const req = project.requirement_state;
    let succeeded = 0;

    // usecase/cost/sales/market are independent of each other — run them concurrently.
    // Each still reports through onTaskComplete the instant IT finishes, not when the
    // whole batch does; Promise.all below is only a barrier before the report step,
    // which needs all four of their outputs as context.
    const parallelRuns: Promise<void>[] = [];

    if (type === 'usecase' || type === 'all') {
      parallelRuns.push(
        (async () => {
          let success = false;
          let usage = ZERO_USAGE;
          try {
            const result = await this.useCaseAgent.generate(req);
            updatedProject.artifacts.use_case = result.data;
            usage = result.usage;
            succeeded++;
            success = true;
          } catch (err) {
            console.error('Failed to generate UseCase document:', err);
          }
          await onTaskComplete?.('usecase', success, usage);
        })(),
      );
    }

    if (type === 'cost' || type === 'all') {
      parallelRuns.push(
        (async () => {
          let success = false;
          let usage = ZERO_USAGE;
          try {
            const result = await this.costAgent.generate(req, orgContext);
            updatedProject.artifacts.cost_model = result.data;
            usage = result.usage;
            succeeded++;
            success = true;
          } catch (err) {
            console.error('Failed to generate Cost model:', err);
          }
          await onTaskComplete?.('cost', success, usage);
        })(),
      );
    }

    if (type === 'sales' || type === 'all') {
      parallelRuns.push(
        (async () => {
          let success = false;
          let usage = ZERO_USAGE;
          try {
            const result = await this.salesAgent.generate(req);
            updatedProject.artifacts.sales_playbook = result.data;
            usage = result.usage;
            succeeded++;
            success = true;
          } catch (err) {
            console.error('Failed to generate Sales playbook:', err);
          }
          await onTaskComplete?.('sales', success, usage);
        })(),
      );
    }

    if (type === 'market' || type === 'all') {
      parallelRuns.push(
        (async () => {
          let success = false;
          let usage = ZERO_USAGE;
          try {
            const result = await this.marketAgent.generate(req);
            updatedProject.artifacts.market_study = result.data;
            usage = result.usage;
            succeeded++;
            success = true;
          } catch (err) {
            console.error('Failed to generate Market study:', err);
          }
          await onTaskComplete?.('market', success, usage);
        })(),
      );
    }

    await Promise.all(parallelRuns);

    if (type === 'report' || type === 'all') {
      let success = false;
      let usage = ZERO_USAGE;
      try {
        const result = await this.synthesisAgent.generate(req, {
          useCase: updatedProject.artifacts.use_case,
          costModel: updatedProject.artifacts.cost_model,
          salesPlaybook: updatedProject.artifacts.sales_playbook,
          marketStudy: updatedProject.artifacts.market_study,
        });
        updatedProject.artifacts.opportunity_scorecard = result.data.scorecard;
        updatedProject.artifacts.executive_summary = result.data.execSummary;
        usage = result.usage;
        succeeded++;
        success = true;
      } catch (err) {
        console.error('Failed to generate Synthesis report:', err);
      }
      await onTaskComplete?.('report', success, usage);
    }

    updatedProject.status = succeeded > 0 ? 'completed' : 'failed';
    updatedProject.updated_at = new Date().toISOString();

    return updatedProject;
  }
}
