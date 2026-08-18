import { LLMProvider } from '../llm/base';
import { ResearchProvider } from '../research/base';
import { DiscoveryAgent } from './discovery_agent';
import { UseCaseAgent } from './usecase_agent';
import { CostAgent } from './cost_agent';
import { SalesAgent } from './sales_agent';
import { MarketAgent } from './market_agent';
import { SynthesisAgent } from './synthesis_agent';
import { Project } from '../common/types/domain';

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
    type: 'usecase' | 'cost' | 'sales' | 'market' | 'report' | 'all'
  ): Promise<Project> {
    const updatedProject: Project = { ...project, status: 'generating' };
    const req = project.requirement_state;
    let succeeded = 0;

    if (type === 'usecase' || type === 'all') {
      try {
        const doc = await this.useCaseAgent.generate(req);
        updatedProject.artifacts.use_case = doc;
        succeeded++;
      } catch (err) {
        console.error('Failed to generate UseCase document:', err);
      }
    }

    if (type === 'cost' || type === 'all') {
      try {
        const cost = await this.costAgent.generate(req);
        updatedProject.artifacts.cost_model = cost;
        succeeded++;
      } catch (err) {
        console.error('Failed to generate Cost model:', err);
      }
    }

    if (type === 'sales' || type === 'all') {
      try {
        const sales = await this.salesAgent.generate(req);
        updatedProject.artifacts.sales_playbook = sales;
        succeeded++;
      } catch (err) {
        console.error('Failed to generate Sales playbook:', err);
      }
    }

    if (type === 'market' || type === 'all') {
      try {
        const market = await this.marketAgent.generate(req);
        updatedProject.artifacts.market_study = market;
        succeeded++;
      } catch (err) {
        console.error('Failed to generate Market study:', err);
      }
    }

    if (type === 'report' || type === 'all') {
      try {
        const { scorecard, execSummary } = await this.synthesisAgent.generate(req, {
          useCase: updatedProject.artifacts.use_case,
          costModel: updatedProject.artifacts.cost_model,
          salesPlaybook: updatedProject.artifacts.sales_playbook,
          marketStudy: updatedProject.artifacts.market_study,
        });
        updatedProject.artifacts.opportunity_scorecard = scorecard;
        updatedProject.artifacts.executive_summary = execSummary;
        succeeded++;
      } catch (err) {
        console.error('Failed to generate Synthesis report:', err);
      }
    }

    updatedProject.status = succeeded > 0 ? 'completed' : 'failed';
    updatedProject.updated_at = new Date().toISOString();

    return updatedProject;
  }
}
