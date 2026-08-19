import React, { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Cpu, DollarSign, Target, BarChart, CheckCircle2, Zap } from 'lucide-react';

interface LandingViewProps {
  onStartDiscovery: (requirement: string) => void;
  isLoading: boolean;
  /** Company-tailored sample requirements fetched from the backend; falls back to generic samples when absent. */
  suggestions?: string[];
}

const DEFAULT_SAMPLE_IDEAS = [
  'Build an AI assistant that helps our sales team prepare for customer meetings.',
  'I want an AI solution that automatically reviews customer support tickets and identifies customers likely to churn.',
  'Automate invoice extraction, three-way matching, and anomaly detection for enterprise accounts payable.',
  'Create an AI-powered regulatory compliance review tool for medical device submission documents.',
];

export const LandingView: React.FC<LandingViewProps> = ({
  onStartDiscovery,
  isLoading,
  suggestions,
}) => {
  const [requirement, setRequirement] = useState('');

  const sampleIdeas = suggestions && suggestions.length > 0 ? suggestions : DEFAULT_SAMPLE_IDEAS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requirement.trim()) return;
    onStartDiscovery(requirement.trim());
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#EFF6FF] text-[#2563EB] px-3 py-1 rounded-full text-xs font-semibold border border-[#BFDBFE]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Enterprise AI Studio Blueprint Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
          Turn a one-line business idea into a <span className="text-[#2563EB]">complete solution blueprint</span>.
        </h1>
        <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
          AI-led conversational discovery transforms vague business goals into comprehensive use case documents, explainable cost models, sales playbooks, and competitive market intelligence.
        </p>
      </div>

      {/* Main Requirement Input Box */}
      <div className="mt-10 max-w-3xl mx-auto bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 relative">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label htmlFor="requirement-input" className="block text-xs font-bold text-[#1E293B] uppercase tracking-wider">
            What business problem or use case do you want to explore?
          </label>
          <div className="relative">
            <textarea
              id="requirement-input"
              rows={4}
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="Build an AI assistant that helps our sales team prepare for customer meetings..."
              className="w-full text-sm sm:text-base text-[#1E293B] placeholder-[#94A3B8] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <Zap className="w-4 h-4 text-[#2563EB]" />
              <span>AI Agent conducts interactive multi-turn discovery</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="submit"
                disabled={!requirement.trim() || isLoading}
                className="w-full sm:w-auto px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] rounded-lg shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Initializing Discovery...</span>
                  </>
                ) : (
                  <>
                    <span>Start Discovery</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Example Quick Prompts */}
        <div className="mt-6 pt-6 border-t border-[#E2E8F0]">
          <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider block mb-2">
            Try a sample enterprise requirement:
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleIdeas.map((idea, idx) => (
              <button
                key={idx}
                onClick={() => setRequirement(idea)}
                className="text-left text-xs bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:text-[#2563EB] text-[#1E293B] border border-[#E2E8F0] rounded-md px-3 py-1.5 transition-colors cursor-pointer truncate max-w-full"
              >
                "{idea.slice(0, 65)}..."
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Value Grid */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] space-y-2">
          <div className="w-9 h-9 rounded-md bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] border border-[#BFDBFE]">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-[#0F172A]">1. Use Case Document</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Detailed business problem, user personas, current vs. future workflows, classified AI capabilities, and Mermaid architecture diagrams.
          </p>
        </div>

        <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] space-y-2">
          <div className="w-9 h-9 rounded-md bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] border border-[#BFDBFE]">
            <DollarSign className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-[#0F172A]">2. Bottom-Up Cost Model</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Lean MVP, Recommended MVP, and Enterprise estimates with workstream effort, cloud infra itemization, and interactive LLM token cost calculator.
          </p>
        </div>

        <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] space-y-2">
          <div className="w-9 h-9 rounded-md bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] border border-[#BFDBFE]">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-[#0F172A]">3. Sales Playbook</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            15s/30s/Exec pitches, ROI quantification formula, objection & failure handling tables, packaging tiers, and 4-week PoV plan.
          </p>
        </div>

        <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] space-y-2">
          <div className="w-9 h-9 rounded-md bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] border border-[#BFDBFE]">
            <BarChart className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm text-[#0F172A]">4. Market & Scorecard</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Competitive matrix, SWOT analysis, 0-100 Opportunity Scorecard, and GTM recommendations.
          </p>
        </div>
      </div>

      {/* Enterprise Reliability Bar */}
      <div className="mt-12 bg-white rounded-lg border border-[#E4E7EC] p-4 flex flex-wrap items-center justify-around gap-4 text-xs text-[#667085]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#16865C]" />
          <span>Provider-Agnostic Architecture (Gemini, OpenAI, Anthropic)</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#16865C]" />
          <span>Explicit Fact vs. Assumption Separation</span>
        </div>
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#16865C]" />
          <span>Server-Side Secure Key Management</span>
        </div>
      </div>
    </div>
  );
};
