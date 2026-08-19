import React from 'react';
import { Award, RefreshCw } from 'lucide-react';
import { OpportunityScorecard } from '../types/index.js';

interface ScorecardViewProps {
  scorecard: OpportunityScorecard | undefined;
  onRegenerate?: () => void;
  isLoading?: boolean;
}

function ensureArray<T>(val: any): T[] {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val) as T[];
  return [];
}

export const ScorecardView: React.FC<ScorecardViewProps> = ({ scorecard, onRegenerate, isLoading }) => {
  if (!scorecard) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center bg-white rounded-xl border border-[#E4E7EC] space-y-3">
        <Award className="w-10 h-10 text-[#2563EB] mx-auto" />
        <h3 className="text-base font-bold text-[#172235]">Opportunity Scorecard Pending</h3>
        <p className="text-xs text-[#667085]">Generate full deliverables to evaluate viability score.</p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-[#16865C] bg-[#E6F4ED] border-[#16865C]/30';
    if (score >= 60) return 'text-[#2563EB] bg-[#EFF6FF] border-[#2563EB]/30';
    return 'text-[#C9362B] bg-[#FFF5F5] border-[#FEB2B2]';
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#E4E7EC] p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#2563EB]/30 uppercase">
              Artifact #5
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#172235]">AI Opportunity Scorecard (0–100)</h1>
          </div>
          <p className="text-xs sm:text-sm text-[#667085]">
            Quantitative assessment across Technical Feasibility, Commercial Viability, Strategic Fit, and Implementation Risk.
          </p>
        </div>

        {onRegenerate && (
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Recalculate Scorecard</span>
          </button>
        )}
      </div>

      {/* Main Composite Score Banner */}
      <div className="bg-white rounded-xl border border-[#E4E7EC] p-6 shadow-2xs flex flex-col md:flex-row items-center gap-6">
        {/* Big Badge */}
        <div className="flex flex-col items-center justify-center p-6 bg-[#172235] text-white rounded-xl border border-[#263445] w-full md:w-56 shrink-0 text-center space-y-1">
          <span className="text-[10px] text-[#98A2B3] uppercase tracking-wider font-bold">Overall Composite Score</span>
          <div className="text-5xl font-extrabold text-[#60A5FA] font-mono">{scorecard.overall_score}</div>
          <span className="text-xs text-[#E4E7EC] font-medium">{scorecard.classification}</span>
        </div>

        {/* Executive Verdict & Decision */}
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#667085] uppercase tracking-wider">Strategic Recommendation:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getScoreColor(scorecard.overall_score)}`}>
              {scorecard.recommendation}
            </span>
          </div>

          <p className="text-sm text-[#263445] leading-relaxed font-medium">{scorecard.recommendation_rationale}</p>

          <div className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] text-xs space-y-1">
            <span className="font-bold text-[#172235] uppercase text-[10px] block">Immediate Next Steps:</span>
            <ul className="list-disc list-inside text-[#667085] space-y-0.5">
              {ensureArray(scorecard.next_steps).map((step: any, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Dimension Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ensureArray(scorecard.dimension_scores).map((dim: any, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#E4E7EC] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-2">
              <h3 className="font-bold text-sm text-[#172235]">{dim.dimension}</h3>
              <span className="font-mono font-bold text-sm text-[#2563EB]">
                {dim.score}/{dim.max_score}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-[#E4E7EC] h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#2563EB] h-full rounded-full transition-all duration-500"
                style={{ width: `${(dim.score / dim.max_score) * 100}%` }}
              />
            </div>

            <p className="text-xs text-[#263445]">{dim.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
