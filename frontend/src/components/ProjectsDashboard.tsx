import React from 'react';
// AI TOKEN USAGE (disabled): Zap was only used by the per-project AI spend badge
import { Sparkles, Plus, Copy, Trash2, ArrowRight, Clock, Building2 } from 'lucide-react';
import { Project } from '../types/index.js';
import { formatUSD, formatShortDate } from '../utils/format.js';

interface ProjectsDashboardProps {
  projects: Project[];
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

export const ProjectsDashboard: React.FC<ProjectsDashboardProps> = ({
  projects,
  onSelectProject,
  onNewProject,
  onDuplicateProject,
  onDeleteProject,
}) => {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">Enterprise Use Case Blueprints</h1>
            <span className="bg-[#EFF6FF] text-[#2563EB] text-xs font-bold px-2 py-0.5 rounded border border-[#BFDBFE]">
              {projects.length} Blueprints
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Automated discovery sessions, multi-tier cost estimations, and GTM playbooks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onNewProject}
            className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Use Case</span>
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto border border-[#BFDBFE]">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A]">No Use Case Blueprints Yet</h3>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            Enter a one-line business idea to start an AI-led discovery session and generate solution blueprints.
          </p>
          <button
            onClick={onNewProject}
            className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Blueprint</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const hasDeliverables = Boolean(project.artifacts?.use_case || project.artifacts?.cost_model);
            const score = project.artifacts?.opportunity_scorecard?.overall_score;
            const costScenario = project.artifacts?.cost_model?.scenarios?.[1] || project.artifacts?.cost_model?.scenarios?.[0];
            // AI TOKEN USAGE (disabled): per-project AI spend shown on the card
            // const creditCost = project.credit_usage?.total_spent || (hasDeliverables ? 0.075 : 0.0125);

            return (
              <div
                key={project.id}
                className="bg-white rounded-xl border border-[#E2E8F0] hover:border-[#2563EB]/50 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5 space-y-3">
                  {/* Status & Date */}
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium border ${
                        hasDeliverables
                          ? 'bg-[#E6F4ED] text-[#16865C] border-[#16865C]/20'
                          : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${hasDeliverables ? 'bg-[#16865C]' : 'bg-[#2563EB]'}`} />
                      {hasDeliverables ? 'Blueprint Ready' : 'In Discovery'}
                    </span>

                    <div className="flex items-center gap-2 text-[#64748B]">
                      {/* AI TOKEN USAGE (disabled): per-project AI spend badge
                      <span className="flex items-center gap-1 font-mono text-[10px] bg-[#F1F5F9] px-1.5 py-0.5 rounded text-[#475569]">
                        <Zap className="w-2.5 h-2.5 text-[#2563EB]" />
                        ${creditCost.toFixed(4)}
                      </span>
                      */}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatShortDate(project.updated_at)}
                      </span>
                    </div>
                  </div>

                  {/* Title & Requirement */}
                  <div>
                    <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#2563EB] transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#64748B] line-clamp-2 mt-1 italic">
                      "{project.initial_requirement}"
                    </p>
                  </div>

                  {/* Highlights Summary Badge */}
                  {hasDeliverables && (
                    <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#E2E8F0] grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-[#64748B] uppercase tracking-wider block">Opportunity</span>
                        <span className="font-bold text-[#0F172A]">{score ? `${score}/100` : 'Evaluated'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#64748B] uppercase tracking-wider block">Est. Budget</span>
                        <span className="font-semibold text-[#1E293B] truncate block">
                          {costScenario ? formatUSD(costScenario.estimated_total) : '$90K-$140K'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action Buttons */}
                <div className="bg-[#F8FAFC] px-5 py-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDuplicateProject(project.id)}
                      className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-white rounded transition-colors cursor-pointer"
                      title="Duplicate Use Case"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteProject(project.id)}
                      className="p-1.5 text-[#64748B] hover:text-[#C9362B] hover:bg-white rounded transition-colors cursor-pointer"
                      title="Delete Use Case"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => onSelectProject(project.id)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    <span>Open Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
