import React, { useState } from 'react';
import { Target, MessageSquare, DollarSign, ShieldAlert, Package, Calendar, RefreshCw, Copy, Check } from 'lucide-react';
import { SalesPlaybook } from '../types/index.js';

interface SalesViewProps {
  salesPlaybook: SalesPlaybook | undefined;
  onRegenerate?: () => void;
  isLoading?: boolean;
}

function ensureArray<T>(val: any): T[] {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val) as T[];
  return [];
}

export const SalesView: React.FC<SalesViewProps> = ({ salesPlaybook, onRegenerate, isLoading }) => {
  const [activePitch, setActivePitch] = useState<'30s' | '15s' | 'exec'>('30s');
  const [copiedPitch, setCopiedPitch] = useState(false);

  if (!salesPlaybook) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center bg-white rounded-xl border border-[#E2E8F0] space-y-3">
        <Target className="w-10 h-10 text-[#2563EB] mx-auto" />
        <h3 className="text-base font-bold text-[#0F172A]">Sales Playbook Pending</h3>
        <p className="text-xs text-[#64748B]">Generate full deliverables to view sales pitches and GTM collateral.</p>
      </div>
    );
  }

  const handleCopyPitch = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const pitchText =
    activePitch === '30s'
      ? salesPlaybook.elevator_pitches?.thirty_sec
      : activePitch === '15s'
      ? salesPlaybook.elevator_pitches?.fifteen_sec
      : salesPlaybook.elevator_pitches?.executive;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
              Artifact #3
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">Sales & Executive Pitch Playbook</h1>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Multi-tier elevator pitches, quantifiable ROI formulas, failure/objection handling matrix, packaging tiers, and PoV execution plan.
          </p>
        </div>

        {onRegenerate && (
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Regenerate Playbook</span>
          </button>
        )}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Pitches & ROI Formula & Objections */}
        <div className="lg:col-span-2 space-y-8">
          {/* Pitch Generator Box */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#2563EB]" />
                <span>Tailored Pitch Scripts</span>
              </h2>

              <div className="flex bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0] text-xs">
                <button
                  onClick={() => setActivePitch('30s')}
                  className={`px-3 py-1 rounded font-semibold transition-colors cursor-pointer ${
                    activePitch === '30s' ? 'bg-[#2563EB] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  30s Elevator
                </button>
                <button
                  onClick={() => setActivePitch('15s')}
                  className={`px-3 py-1 rounded font-semibold transition-colors cursor-pointer ${
                    activePitch === '15s' ? 'bg-[#2563EB] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  15s Quick
                </button>
                <button
                  onClick={() => setActivePitch('exec')}
                  className={`px-3 py-1 rounded font-semibold transition-colors cursor-pointer ${
                    activePitch === 'exec' ? 'bg-[#2563EB] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Exec Board
                </button>
              </div>
            </div>

            <div className="bg-[#F8FAFC] rounded-xl p-5 border border-[#E2E8F0] space-y-3 relative">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span className="font-bold uppercase tracking-wider text-[10px]">Verbatim Script:</span>
                <button
                  onClick={() => handleCopyPitch(pitchText || '')}
                  className="flex items-center gap-1 text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  {copiedPitch ? <Check className="w-3.5 h-3.5 text-[#16865C]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPitch ? 'Copied Script' : 'Copy Script'}</span>
                </button>
              </div>
              <p className="text-sm text-[#0F172A] leading-relaxed italic font-medium">"{pitchText}"</p>
            </div>
          </section>

          {/* ROI & Business Value Formula */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <DollarSign className="w-4 h-4 text-[#2563EB]" />
              <span>Quantifiable ROI & Economic Formula</span>
            </h2>

            <div className="p-4 bg-[#EFF6FF] rounded-xl border border-[#BFDBFE] space-y-2 text-xs">
              <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider block">
                Formula: {salesPlaybook.roi_quantification_formula?.formula_name || 'Value Model'}
              </span>
              <p className="text-sm font-mono font-bold text-[#0F172A] bg-white p-2 rounded border border-[#E2E8F0]">
                {salesPlaybook.roi_quantification_formula?.expression}
              </p>

              <div className="pt-2 text-[#1E293B]">
                <span className="text-[10px] text-[#64748B] block uppercase">Example Calculation</span>
                <p className="text-xs">{salesPlaybook.roi_quantification_formula?.example_calculation}</p>
              </div>
            </div>
          </section>

          {/* Objection Handling Matrix */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <ShieldAlert className="w-4 h-4 text-[#2563EB]" />
              <span>Objection & Failure Mode Battlecard</span>
            </h2>

            <div className="space-y-3">
              {ensureArray(salesPlaybook.objection_handling).map((obj: any, i) => (
                <div key={i} className="p-4 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2 text-xs">
                  <span className="font-bold text-[#C9362B] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" /> Objection: "{obj.objection}"
                  </span>

                  <div className="space-y-1 bg-white p-3 rounded border border-[#E2E8F0] text-[#1E293B]">
                    <span className="text-[10px] font-bold text-[#16865C] uppercase block">Recommended Response:</span>
                    <p className="leading-relaxed">{obj.recommended_response}</p>
                  </div>

                  <div className="text-[11px] text-[#64748B] italic">
                    Proof Required: <span className="text-[#1E293B] font-medium">{obj.proof_required}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 1 Col: Packaging Tiers & PoV Plan */}
        <div className="space-y-6">
          {/* Packaging Tiers */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <Package className="w-4 h-4 text-[#2563EB]" />
              <span>Commercial Packaging Tiers</span>
            </h2>

            <div className="space-y-3">
              {ensureArray(salesPlaybook.packaging_tiers).map((tier: any, i) => (
                <div key={i} className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">{tier.tier_name}</span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">Target: {tier.target}</p>
                  <div className="pt-2 border-t border-[#E2E8F0] space-y-1">
                    <span className="text-[10px] font-bold text-[#64748B] uppercase block">Included Scope:</span>
                    <ul className="list-disc list-inside text-[11px] text-[#1E293B] space-y-0.5">
                      {ensureArray(tier.included_features).map((f: any, idx) => (
                        <li key={idx}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Proof of Value Plan */}
          {salesPlaybook.proof_of_value_plan && (
            <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
                <Calendar className="w-4 h-4 text-[#2563EB]" />
                <span>Proof-of-Value Roadmap ({salesPlaybook.proof_of_value_plan.duration_weeks} Weeks)</span>
              </h2>

              <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2 text-xs">
                <p className="text-[11px] text-[#1E293B]">{salesPlaybook.proof_of_value_plan.scope}</p>
                <div className="text-[10px] text-[#16865C] font-semibold pt-1 border-t border-[#E2E8F0]">
                  Success Criteria: {salesPlaybook.proof_of_value_plan.success_criteria?.join(', ')}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
