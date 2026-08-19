import React from 'react';
import { BarChart2, Shield, TrendingUp, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { MarketStudy } from '../types/index.js';

interface MarketViewProps {
  marketStudy: MarketStudy | undefined;
  onRegenerate?: () => void;
  isLoading?: boolean;
}

function ensureArray<T>(val: any): T[] {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val) as T[];
  return [];
}

export const MarketView: React.FC<MarketViewProps> = ({ marketStudy, onRegenerate, isLoading }) => {
  if (!marketStudy) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center bg-white rounded-xl border border-[#E2E8F0] space-y-3">
        <BarChart2 className="w-10 h-10 text-[#2563EB] mx-auto" />
        <h3 className="text-base font-bold text-[#0F172A]">Market Intelligence Pending</h3>
        <p className="text-xs text-[#64748B]">Generate full deliverables to view competitor matrix & SWOT analysis.</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
              Artifact #4
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">Competitive Market & SWOT Intelligence</h1>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Market definition, competitor comparison matrix, SWOT analysis, and positioning strategy.
          </p>
        </div>

        {onRegenerate && (
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Update Market Study</span>
          </button>
        )}
      </div>

      {/* Market Sizing Metrics Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-2">
        <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Market Definition & Scope</span>
        <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">{marketStudy.market_definition}</p>
        <p className="text-xs text-[#64748B]">{marketStudy.market_need}</p>
      </div>

      {/* Competitor Comparison Matrix Table */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <BarChart2 className="w-4 h-4 text-[#2563EB]" />
          <span>Competitive Landscape Matrix</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase text-[10px] font-bold">
                <th className="p-3">Competitor / Product</th>
                <th className="p-3">Type</th>
                <th className="p-3">Strengths</th>
                <th className="p-3">Gaps & Weaknesses</th>
                <th className="p-3">Differentiation vs. Us</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#1E293B]">
              {ensureArray(marketStudy.competitors).map((comp: any, i) => (
                <tr key={i} className="hover:bg-[#F8FAFC]">
                  <td className="p-3 font-bold text-[#0F172A]">
                    {comp.company} {comp.product ? `(${comp.product})` : ''}
                  </td>
                  <td className="p-3">
                    <span className="bg-white border border-[#E2E8F0] px-2 py-0.5 rounded text-[10px] text-[#64748B]">
                      {comp.type}
                    </span>
                  </td>
                  <td className="p-3 text-[#16865C]">{ensureArray(comp.strengths).join(', ')}</td>
                  <td className="p-3 text-[#C9362B]">{ensureArray(comp.weaknesses).join(', ')}</td>
                  <td className="p-3 font-semibold text-[#2563EB] bg-[#EFF6FF]/50">{comp.differentiation_vs_us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SWOT Matrix Grid */}
      {marketStudy.swot && (
        <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
            <Shield className="w-4 h-4 text-[#2563EB]" />
            <span>SWOT Analysis</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Strengths */}
            <div className="p-4 bg-[#E6F4ED] rounded-xl border border-[#16865C]/30 space-y-2">
              <span className="font-bold text-[#16865C] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Strengths
              </span>
              <ul className="list-disc list-inside text-[#1E293B] space-y-1">
                {ensureArray(marketStudy.swot.strengths).map((s: any, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="p-4 bg-[#FFF5F5] rounded-xl border border-[#FEB2B2] space-y-2">
              <span className="font-bold text-[#C9362B] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Weaknesses
              </span>
              <ul className="list-disc list-inside text-[#1E293B] space-y-1">
                {ensureArray(marketStudy.swot.weaknesses).map((w: any, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="p-4 bg-[#EFF6FF] rounded-xl border border-[#BFDBFE] space-y-2">
              <span className="font-bold text-[#2563EB] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Opportunities
              </span>
              <ul className="list-disc list-inside text-[#1E293B] space-y-1">
                {ensureArray(marketStudy.swot.opportunities).map((o: any, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>

            {/* Threats */}
            <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2">
              <span className="font-bold text-[#64748B] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Threats
              </span>
              <ul className="list-disc list-inside text-[#1E293B] space-y-1">
                {ensureArray(marketStudy.swot.threats).map((t: any, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Positioning Strategy */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3">
        <h3 className="text-sm font-bold text-[#0F172A]">Positioning & White Space Opportunities</h3>
        <p className="text-xs text-[#1E293B] leading-relaxed">{marketStudy.positioning_strategy}</p>
      </section>
    </div>
  );
};
