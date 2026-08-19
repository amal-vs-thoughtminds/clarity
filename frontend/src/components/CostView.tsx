import React, { useState, useEffect, useMemo } from 'react';
import {
  DollarSign,
  Server,
  Calculator,
  RefreshCw,
  Layers,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Sliders,
  ArrowRight,
  Users,
  Building2,
  Globe,
  Settings,
  PieChart,
  Plus,
  Minus,
  TrendingDown,
  Info
} from 'lucide-react';
import { CostModel, CostScenario, MonthlyInfraCost } from '../types/index.js';
import { RateCardConfig, RoleRate, ScenarioStaffingModel, StaffingAllocation } from '../types/rate_card.js';
import {
  loadRateCardConfig,
  DEFAULT_SCENARIO_STAFFING,
  DEFAULT_RATE_CARD_CONFIG,
} from '../utils/rateCardDefaults.js';
import { RateCardConfigModal } from './RateCardConfigModal.js';

interface CostViewProps {
  costModel: CostModel | undefined;
  onRegenerate?: () => void;
  isLoading?: boolean;
  onOpenRateCardConfig?: () => void;
}

export const CostView: React.FC<CostViewProps> = ({
  costModel,
  onRegenerate,
  isLoading,
  onOpenRateCardConfig
}) => {
  // Rate Card State
  const [rateCardConfig, setRateCardConfig] = useState<RateCardConfig>(loadRateCardConfig);
  const [isRateCardModalOpen, setIsRateCardModalOpen] = useState<boolean>(false);

  // Scenarios normalization
  const rawScenarios = costModel?.scenarios;
  const scenariosList: CostScenario[] = Array.isArray(rawScenarios)
    ? rawScenarios
    : (typeof rawScenarios === 'object' && rawScenarios ? (Object.values(rawScenarios) as CostScenario[]) : []);

  // Find initial recommended scenario index (or 1 / 0)
  const initialIndex = scenariosList.findIndex((s) => s?.name?.toLowerCase().includes('recommended'));
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState<number>(initialIndex >= 0 ? initialIndex : 0);

  // Selected scenario object
  const activeScenario: CostScenario | undefined = scenariosList[selectedScenarioIndex] || scenariosList[0];

// Helper key for staffing presets
const getScenarioKey = (name?: string) => {
  const sName = (name || '').toLowerCase();
  if (sName.includes('small') || sName.includes('lean')) return 'small / lean mvp';
  if (sName.includes('enterprise')) return 'enterprise-grade';
  return 'recommended mvp';
};

// Pure helper function to apply delivery model presets to allocations
function applyPresetToAllocations(
  allocations: StaffingAllocation[],
  preset: 'recommended' | 'onsite_only' | 'hybrid' | 'offshore_only',
  scenarioKey: string
): StaffingAllocation[] {
  if (preset === 'recommended') {
    return DEFAULT_SCENARIO_STAFFING[scenarioKey]?.allocations || allocations;
  }

  const baseDefault = DEFAULT_SCENARIO_STAFFING[scenarioKey]?.allocations || allocations;

  return baseDefault.map((alloc) => {
    const totalHeadcount = Math.round((alloc.onsite_count + alloc.offshore_count) * 100) / 100;

    if (preset === 'onsite_only') {
      return {
        ...alloc,
        onsite_count: totalHeadcount,
        offshore_count: 0,
      };
    }

    if (preset === 'offshore_only') {
      return {
        ...alloc,
        onsite_count: 0,
        offshore_count: totalHeadcount,
      };
    }

    if (preset === 'hybrid') {
      const half = Math.round((totalHeadcount / 2) * 100) / 100;
      const rem = Math.round((totalHeadcount - half) * 100) / 100;
      return {
        ...alloc,
        onsite_count: half,
        offshore_count: rem,
      };
    }

    return alloc;
  });
}

// Pure calculation helper for any scenario staffing
function calculateScenarioStaffingMetrics(
  allocations: StaffingAllocation[],
  workingDays: number,
  rateCardConfig: RateCardConfig
) {
  let totalOnsiteCost = 0;
  let totalOffshoreCost = 0;
  let totalOnsiteHeadcount = 0;
  let totalOffshoreHeadcount = 0;
  let totalOnsiteDays = 0;
  let totalOffshoreDays = 0;

  const roleBreakdowns = rateCardConfig.roles.map((role) => {
    const alloc = allocations.find((a) => a.role_id === role.id) || {
      role_id: role.id,
      onsite_count: 0,
      offshore_count: 0,
      allocation_pct: 100,
    };

    const onsiteDays = alloc.onsite_count * workingDays;
    const offshoreDays = alloc.offshore_count * workingDays;
    const onsiteCost = onsiteDays * role.onsite_day_rate;
    const offshoreCost = offshoreDays * role.offshore_day_rate;
    const totalRoleCost = onsiteCost + offshoreCost;
    const totalRoleHeadcount = Math.round((alloc.onsite_count + alloc.offshore_count) * 100) / 100;
    const totalRoleDays = onsiteDays + offshoreDays;
    const blendedRoleRate = totalRoleDays > 0 ? Math.round(totalRoleCost / totalRoleDays) : role.onsite_day_rate;

    totalOnsiteCost += onsiteCost;
    totalOffshoreCost += offshoreCost;
    totalOnsiteHeadcount += alloc.onsite_count;
    totalOffshoreHeadcount += alloc.offshore_count;
    totalOnsiteDays += onsiteDays;
    totalOffshoreDays += offshoreDays;

    return {
      role,
      alloc,
      onsiteDays,
      offshoreDays,
      onsiteCost,
      offshoreCost,
      totalRoleCost,
      totalRoleHeadcount,
      totalRoleDays,
      blendedRoleRate,
    };
  });

  const calculatedDevTotal = totalOnsiteCost + totalOffshoreCost;
  const totalHeadcount = Math.round((totalOnsiteHeadcount + totalOffshoreHeadcount) * 100) / 100;
  const totalWorkingPersonDays = totalOnsiteDays + totalOffshoreDays;
  const overallBlendedDayRate = totalWorkingPersonDays > 0 ? Math.round(calculatedDevTotal / totalWorkingPersonDays) : 800;
  const overallBlendedHourlyRate = Math.round(overallBlendedDayRate / (rateCardConfig.working_hours_per_day || 8));

  // Baseline 100% Onsite comparison cost
  const hypothetical100PctOnsiteCost = roleBreakdowns.reduce((acc, rb) => {
    return acc + (rb.totalRoleHeadcount * workingDays * rb.role.onsite_day_rate);
  }, 0);

  const savingsVsOnsite = Math.max(0, hypothetical100PctOnsiteCost - calculatedDevTotal);
  const savingsPct = hypothetical100PctOnsiteCost > 0 ? Math.round((savingsVsOnsite / hypothetical100PctOnsiteCost) * 100) : 0;
  const onsiteSharePct = calculatedDevTotal > 0 ? Math.round((totalOnsiteCost / calculatedDevTotal) * 100) : 0;
  const offshoreSharePct = 100 - onsiteSharePct;

  return {
    roleBreakdowns,
    calculatedDevTotal,
    totalOnsiteCost,
    totalOffshoreCost,
    totalOnsiteHeadcount: Math.round(totalOnsiteHeadcount * 100) / 100,
    totalOffshoreHeadcount: Math.round(totalOffshoreHeadcount * 100) / 100,
    totalHeadcount,
    totalWorkingPersonDays,
    overallBlendedDayRate,
    overallBlendedHourlyRate,
    hypothetical100PctOnsiteCost,
    savingsVsOnsite,
    savingsPct,
    onsiteSharePct,
    offshoreSharePct,
  };
}

  // Staffing Allocation State for all scenarios
  const [customStaffing, setCustomStaffing] = useState<Record<string, StaffingAllocation[]>>(() => {
    return {
      'small / lean mvp': DEFAULT_SCENARIO_STAFFING['small / lean mvp'].allocations,
      'recommended mvp': DEFAULT_SCENARIO_STAFFING['recommended mvp'].allocations,
      'enterprise-grade': DEFAULT_SCENARIO_STAFFING['enterprise-grade'].allocations,
    };
  });

  // Delivery Blend Preset: 'recommended' (20/80) | 'onsite_only' (100/0) | 'hybrid' (50/50) | 'offshore_only' (0/100) | 'custom'
  const [blendPreset, setBlendPreset] = useState<'recommended' | 'onsite_only' | 'hybrid' | 'offshore_only' | 'custom'>('recommended');

  const currentScenarioKey = getScenarioKey(activeScenario?.name);
  const activeAllocations = customStaffing[currentScenarioKey] || DEFAULT_SCENARIO_STAFFING[currentScenarioKey]?.allocations || [];

  // Duration in weeks & days for active scenario
  const scenarioWeeks = activeScenario?.duration_weeks
    ? Math.round((activeScenario.duration_weeks.min + activeScenario.duration_weeks.max) / 2)
    : (DEFAULT_SCENARIO_STAFFING[currentScenarioKey]?.estimated_weeks || 10);
  const workingDays = scenarioWeeks * 5;

  // Calculate live dynamic metrics for all scenarios to display on top cards
  const allScenariosCalculations = useMemo(() => {
    return scenariosList.map((scenario) => {
      const sKey = getScenarioKey(scenario.name);
      const weeks = scenario.duration_weeks
        ? Math.round((scenario.duration_weeks.min + scenario.duration_weeks.max) / 2)
        : (DEFAULT_SCENARIO_STAFFING[sKey]?.estimated_weeks || 10);
      const days = weeks * 5;
      const allocs = customStaffing[sKey] || DEFAULT_SCENARIO_STAFFING[sKey]?.allocations || [];
      const calc = calculateScenarioStaffingMetrics(allocs, days, rateCardConfig);
      return {
        scenario,
        sKey,
        weeks,
        days,
        allocs,
        calc,
      };
    });
  }, [scenariosList, customStaffing, rateCardConfig]);

  // Model Pricing Rates per 1M tokens
  const pricingRates: Record<string, { name: string; inputPerM: number; outputPerM: number; provider: string }> = {
    'gpt-4o-mini': { name: 'OpenAI GPT-4o mini', inputPerM: 0.15, outputPerM: 0.60, provider: 'OpenAI' },
    'gemini-flash': { name: 'Google Gemini 1.5 Flash', inputPerM: 0.075, outputPerM: 0.30, provider: 'Google Cloud Vertex' },
    'gemini-pro': { name: 'Google Gemini 1.5 Pro', inputPerM: 1.25, outputPerM: 5.00, provider: 'Google Cloud Vertex' },
    'gpt4o': { name: 'OpenAI GPT-4o Enterprise', inputPerM: 2.50, outputPerM: 10.00, provider: 'Azure / OpenAI' },
    'claude-sonnet': { name: 'Anthropic Claude 3.5 Sonnet', inputPerM: 3.00, outputPerM: 15.00, provider: 'AWS Bedrock / Anthropic' },
  };

  // Interactive LLM Cost Simulator state
  const [selectedModel, setSelectedModel] = useState<string>('gpt-4o-mini');
  const [callsPerDay, setCallsPerDay] = useState<number>(2000);
  const [avgInputTokens, setAvgInputTokens] = useState<number>(2500);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(750);
  const [isCustomTuned, setIsCustomTuned] = useState<boolean>(false);

  // Helper to derive default simulator values for a specific scenario based on the use case
  const getScenarioDefaults = (scenario: CostScenario | undefined, index: number) => {
    if (!scenario) return { callsPerDay: 1500, avgInputTokens: 2500, avgOutputTokens: 750, model: 'gpt-4o-mini' };

    if (scenario.llm_simulator_defaults) {
      return {
        callsPerDay: scenario.llm_simulator_defaults.calls_per_day || 1500,
        avgInputTokens: scenario.llm_simulator_defaults.avg_input_tokens || 2500,
        avgOutputTokens: scenario.llm_simulator_defaults.avg_output_tokens || 750,
        model: scenario.llm_simulator_defaults.recommended_model || 'gpt-4o-mini'
      };
    }

    // Base fallback derived from costModel llm_cost_calculator if available
    const baseUsers = costModel?.llm_cost_calculator?.active_users || 100;
    const baseReqPerUser = costModel?.llm_cost_calculator?.requests_per_user_per_day || 12;
    const baseInput = costModel?.llm_cost_calculator?.avg_input_tokens || 2800;
    const baseOutput = costModel?.llm_cost_calculator?.avg_output_tokens || 700;

    const sName = scenario.name?.toLowerCase() || '';
    if (sName.includes('small') || sName.includes('lean') || index === 0) {
      return {
        callsPerDay: Math.max(200, Math.round(baseUsers * 3)),
        avgInputTokens: Math.max(800, Math.round(baseInput * 0.65)),
        avgOutputTokens: Math.max(300, Math.round(baseOutput * 0.65)),
        model: 'gpt-4o-mini'
      };
    } else if (sName.includes('enterprise') || index === 2) {
      return {
        callsPerDay: Math.max(5000, Math.round(baseUsers * 40)),
        avgInputTokens: Math.round(baseInput * 1.5),
        avgOutputTokens: Math.round(baseOutput * 1.3),
        model: 'gpt-4o-mini'
      };
    } else {
      // Recommended MVP
      return {
        callsPerDay: Math.max(1000, Math.round(baseUsers * baseReqPerUser)),
        avgInputTokens: baseInput,
        avgOutputTokens: baseOutput,
        model: 'gpt-4o-mini'
      };
    }
  };

  // Sync simulator defaults whenever selected MVP version changes
  useEffect(() => {
    if (activeScenario) {
      const defaults = getScenarioDefaults(activeScenario, selectedScenarioIndex);
      setCallsPerDay(defaults.callsPerDay);
      setAvgInputTokens(defaults.avgInputTokens);
      setAvgOutputTokens(defaults.avgOutputTokens);
      if (defaults.model && pricingRates[defaults.model]) {
        setSelectedModel(defaults.model);
      }
      setIsCustomTuned(false);
    }
  }, [selectedScenarioIndex, costModel]);

  const handleResetToScenarioDefaults = () => {
    if (activeScenario) {
      const defaults = getScenarioDefaults(activeScenario, selectedScenarioIndex);
      setCallsPerDay(defaults.callsPerDay);
      setAvgInputTokens(defaults.avgInputTokens);
      setAvgOutputTokens(defaults.avgOutputTokens);
      if (defaults.model && pricingRates[defaults.model]) {
        setSelectedModel(defaults.model);
      }
      setIsCustomTuned(false);
    }
  };

  // Headcount modifier helpers
  const handleUpdateHeadcount = (roleId: string, type: 'onsite' | 'offshore', delta: number) => {
    setCustomStaffing((prev) => {
      const currentList = prev[currentScenarioKey] || DEFAULT_SCENARIO_STAFFING[currentScenarioKey]?.allocations || [];
      const updated = currentList.map((alloc) => {
        if (alloc.role_id !== roleId) return alloc;
        const currentCount = type === 'onsite' ? alloc.onsite_count : alloc.offshore_count;
        const newCount = Math.max(0, Math.round((currentCount + delta) * 10) / 10);
        return {
          ...alloc,
          [type === 'onsite' ? 'onsite_count' : 'offshore_count']: newCount,
        };
      });
      return {
        ...prev,
        [currentScenarioKey]: updated,
      };
    });
    setBlendPreset('custom');
  };

  // Preset apply handler across all scenarios for consistent, accurate modeling
  const handleApplyPreset = (preset: 'recommended' | 'onsite_only' | 'hybrid' | 'offshore_only') => {
    setBlendPreset(preset);

    setCustomStaffing((prev) => {
      const updated: Record<string, StaffingAllocation[]> = {};
      ['small / lean mvp', 'recommended mvp', 'enterprise-grade'].forEach((key) => {
        const currentList = prev[key] || DEFAULT_SCENARIO_STAFFING[key]?.allocations || [];
        updated[key] = applyPresetToAllocations(currentList, preset, key);
      });
      return updated;
    });
  };

  // Detailed Team Staffing Cost Calculation for active scenario
  const staffingCalculation = useMemo(() => {
    return calculateScenarioStaffingMetrics(activeAllocations, workingDays, rateCardConfig);
  }, [rateCardConfig, activeAllocations, workingDays]);

  if (!costModel || scenariosList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center bg-white rounded-lg border border-[#E4E7EC] space-y-3">
        <DollarSign className="w-10 h-10 text-[#2563EB] mx-auto" />
        <h3 className="text-base font-bold text-[#172235]">Cost Model Pending</h3>
        <p className="text-xs text-[#667085]">Generate full deliverables to view bottom-up cost estimates and the interactive token calculator.</p>
      </div>
    );
  }

  // Token math calculations
  const currentRate = pricingRates[selectedModel] || pricingRates['gpt-4o-mini'];
  const dailyInputTokens = callsPerDay * avgInputTokens;
  const dailyOutputTokens = callsPerDay * avgOutputTokens;
  const dailyInputM = dailyInputTokens / 1000000;
  const dailyOutputM = dailyOutputTokens / 1000000;

  const dailyInputCost = dailyInputM * currentRate.inputPerM;
  const dailyOutputCost = dailyOutputM * currentRate.outputPerM;
  const dailyCost = dailyInputCost + dailyOutputCost;
  const monthlyCost = dailyCost * 30;
  const annualCost = monthlyCost * 12;
  const costPerCall = callsPerDay > 0 ? (dailyCost / callsPerDay) : 0;

  // Active scenario infrastructure items
  const scenarioInfra: MonthlyInfraCost[] = Array.isArray(activeScenario?.monthly_infrastructure) && activeScenario.monthly_infrastructure.length > 0
    ? activeScenario.monthly_infrastructure
    : (Array.isArray(costModel.monthly_infrastructure) ? costModel.monthly_infrastructure : []);

  const totalMonthlyInfra = scenarioInfra.reduce((acc, item) => acc + (Number(item.estimated_monthly) || 0), 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Rate Card Configuration Modal */}
      <RateCardConfigModal
        isOpen={isRateCardModalOpen}
        onClose={() => setIsRateCardModalOpen(false)}
        rateCardConfig={rateCardConfig}
        onUpdateRateCard={(updated) => setRateCardConfig(updated)}
      />

      {/* Header Banner */}
      <div className="bg-white rounded-lg border border-[#E4E7EC] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#2563EB]/30 uppercase tracking-wide">
              Deliverable #2
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#172235]">Development Cost Model & Staffing Engine</h1>
          </div>
          <p className="text-xs sm:text-sm text-[#667085]">
            Structure team headcounts, configure Onsite & Offshore standard rate cards, and simulate calibrated LLM token expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Rate Card Config Trigger */}
          <button
            onClick={() => setIsRateCardModalOpen(true)}
            className="flex items-center gap-1.5 bg-[#F7F8FA] hover:bg-[#E4E7EC] text-[#263445] border border-[#E4E7EC] text-xs font-semibold px-3.5 py-2 rounded transition-colors cursor-pointer"
            title="Configure role-based Onsite & Offshore rate cards"
          >
            <Settings className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Configure Rate Card</span>
          </button>

          {onRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] text-white text-xs font-semibold px-4 py-2 rounded transition-colors cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Recalculating...' : 'Recalculate Estimates'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Scenario Selection Header & Segmented Switcher */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-[#172235] uppercase tracking-wider block">
              1. Select Implementation MVP Version
            </span>
            <p className="text-xs text-[#667085]">
              Click any scenario card below to view its specific developer staffing structure, rate card calculations, and cloud infrastructure.
            </p>
          </div>

          <div className="inline-flex bg-[#F7F8FA] p-1 rounded-lg border border-[#E4E7EC] self-start sm:self-auto">
            {scenariosList.map((scenario, index) => {
              const isSelected = selectedScenarioIndex === index;
              return (
                <button
                  key={index}
                  onClick={() => setSelectedScenarioIndex(index)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#172235] shadow-xs font-bold border border-[#E4E7EC]'
                      : 'text-[#667085] hover:text-[#172235]'
                  }`}
                >
                  {scenario.name}
                  {scenario.name?.toLowerCase().includes('recommended') && ' ★'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clickable 3-Scenario Grid Cards with Live Calculated Costs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {allScenariosCalculations.map(({ scenario, weeks, calc }, index) => {
            const isSelected = selectedScenarioIndex === index;
            const isRecommended = scenario.name?.toLowerCase().includes('recommended');
            const minW = scenario.duration_weeks?.min || Math.max(2, weeks - 2);
            const maxW = scenario.duration_weeks?.max || (weeks + 2);

            return (
              <div
                key={index}
                onClick={() => setSelectedScenarioIndex(index)}
                className={`rounded-lg p-5 transition-all cursor-pointer relative overflow-hidden border ${
                  isSelected
                    ? 'bg-[#EFF6FF]/40 border-2 border-[#2563EB] shadow-xs ring-1 ring-[#2563EB]/20'
                    : 'bg-white border-[#E4E7EC] hover:border-[#CBD5E1] hover:bg-[#F7F8FA]'
                }`}
              >
                {/* Selected Ribbon / Indicator */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-bold uppercase tracking-wider ${isSelected ? 'text-[#2563EB]' : 'text-[#667085]'}`}>
                      {scenario.name}
                    </span>
                    {isRecommended && (
                      <span className="text-[10px] bg-[#2563EB] text-white px-1.5 py-0.2 rounded font-bold">
                        Target
                      </span>
                    )}
                  </div>

                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#2563EB]/30 text-[#2563EB] font-semibold'
                      : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#263445]'
                  }`}>
                    {minW}–{maxW} Weeks
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#172235] font-mono">
                    ${calc.calculatedDevTotal.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#667085]">calc. build</span>
                </div>

                <div className="text-[11px] text-[#667085] flex items-center justify-between mt-1 pt-1 border-t border-[#E4E7EC]/50 font-mono">
                  <span>${calc.overallBlendedDayRate}/day blended</span>
                  <span>{calc.totalHeadcount} FTEs ({calc.totalWorkingPersonDays} d)</span>
                </div>

                {scenario.scope_summary ? (
                  <p className="text-xs text-[#263445] mt-2 line-clamp-2 leading-relaxed">
                    {scenario.scope_summary}
                  </p>
                ) : (
                  <p className="text-xs text-[#667085] mt-2">
                    {isRecommended ? 'Balanced production implementation with full workflows.' : index === 0 ? 'Core pilot MVP with lean essential integrations.' : 'High-availability multi-tenant enterprise solution.'}
                  </p>
                )}

                <div className="mt-3 pt-3 border-t border-[#E4E7EC] flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 text-[#667085]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#16865C]" />
                    <span>Confidence: <strong className="text-[#172235]">{scenario.confidence || 'High'}</strong></span>
                  </div>
                  <div className="flex items-center gap-1 font-semibold text-[#2563EB]">
                    {isSelected ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                      </span>
                    ) : (
                      <span className="text-[#667085] hover:text-[#172235] flex items-center gap-0.5">
                        Select <ArrowRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION: Developer Headcount Structure & Rate Card Calculation Engine */}
      <section className="bg-white rounded-lg border border-[#E4E7EC] p-5 sm:p-6 space-y-6">
        {/* Section Header with Delivery Model Presets & KPIs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#172235]">Developer Headcount & Onsite/Offshore Staffing Structure</h2>
                  <span className="bg-[#F7F8FA] border border-[#E4E7EC] text-[#263445] text-[10px] font-bold px-2 py-0.5 rounded">
                    {activeScenario?.name}
                  </span>
                </div>
                <p className="text-xs text-[#667085]">
                  Calculates total engineering costs based on required developer headcount per role and standard Onsite/Offshore rate cards.
                </p>
              </div>
            </div>
          </div>

          {/* Delivery Model Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#667085] font-medium">Delivery Model:</span>
            <div className="inline-flex bg-[#F7F8FA] p-1 rounded-lg border border-[#E4E7EC] text-xs">
              <button
                onClick={() => handleApplyPreset('recommended')}
                className={`px-2.5 py-1 font-semibold rounded transition-colors cursor-pointer ${
                  blendPreset === 'recommended' ? 'bg-[#172235] text-white shadow-xs' : 'text-[#667085] hover:text-[#172235]'
                }`}
                title="Global Delivery: 20% Onsite Architects + 80% Offshore Engineering"
              >
                Global Hybrid (20/80)
              </button>
              <button
                onClick={() => handleApplyPreset('onsite_only')}
                className={`px-2.5 py-1 font-semibold rounded transition-colors cursor-pointer ${
                  blendPreset === 'onsite_only' ? 'bg-[#172235] text-white shadow-xs' : 'text-[#667085] hover:text-[#172235]'
                }`}
                title="100% Onsite US/EU Dedicated Delivery"
              >
                100% Onsite
              </button>
              <button
                onClick={() => handleApplyPreset('hybrid')}
                className={`px-2.5 py-1 font-semibold rounded transition-colors cursor-pointer ${
                  blendPreset === 'hybrid' ? 'bg-[#172235] text-white shadow-xs' : 'text-[#667085] hover:text-[#172235]'
                }`}
                title="50% Onsite / 50% Offshore Balanced Staffing"
              >
                50/50 Balanced
              </button>
              <button
                onClick={() => handleApplyPreset('offshore_only')}
                className={`px-2.5 py-1 font-semibold rounded transition-colors cursor-pointer ${
                  blendPreset === 'offshore_only' ? 'bg-[#172235] text-white shadow-xs' : 'text-[#667085] hover:text-[#172235]'
                }`}
                title="100% Offshore Dedicated Engineering Team"
              >
                100% Offshore
              </button>
            </div>
          </div>
        </div>

        {/* Top Summary Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {/* Total Staffing Headcount */}
          <div className="p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] space-y-1">
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">Total Team Size</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#172235] font-mono">{staffingCalculation.totalHeadcount} FTEs</span>
            </div>
            <div className="text-[11px] text-[#667085] flex items-center gap-1">
              <span>{staffingCalculation.totalOnsiteHeadcount} Onsite</span> • <span>{staffingCalculation.totalOffshoreHeadcount} Offshore</span>
            </div>
          </div>

          {/* Timeline & Effort */}
          <div className="p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] space-y-1">
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">Timeline & Effort</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#172235] font-mono">{scenarioWeeks} Wks</span>
              <span className="text-xs text-[#667085]">({workingDays} Days)</span>
            </div>
            <div className="text-[11px] text-[#667085]">
              {staffingCalculation.totalWorkingPersonDays} Total Person-Days
            </div>
          </div>

          {/* Blended Day Rate */}
          <div className="p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] space-y-1">
            <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">Blended Rate Card</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#172235] font-mono">${staffingCalculation.overallBlendedDayRate}</span>
              <span className="text-xs text-[#667085]">/ day</span>
            </div>
            <div className="text-[11px] text-[#667085]">
              ~${staffingCalculation.overallBlendedHourlyRate}/hr blended rate
            </div>
          </div>

          {/* Total Calculated Build Cost */}
          <div className="p-3.5 bg-[#EFF6FF] rounded-lg border border-[#2563EB]/30 space-y-1">
            <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider block">Calculated Build Cost</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#2563EB] font-mono">
                ${staffingCalculation.calculatedDevTotal.toLocaleString()}
              </span>
            </div>
            <div className="text-[11px] text-[#263445] flex items-center justify-between">
              <span>Onsite: ${staffingCalculation.totalOnsiteCost.toLocaleString()}</span>
            </div>
          </div>

          {/* Global Delivery Cost Savings */}
          <div className="p-3.5 bg-[#E6F4ED] rounded-lg border border-[#16865C]/30 space-y-1 col-span-2 sm:col-span-2 lg:col-span-1">
            <span className="text-[10px] font-bold text-[#16865C] uppercase tracking-wider block flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5" /> Arbitrage Savings
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#16865C] font-mono">
                ${staffingCalculation.savingsVsOnsite.toLocaleString()}
              </span>
            </div>
            <div className="text-[11px] text-[#16865C] font-medium">
              Saved {staffingCalculation.savingsPct}% vs 100% Onsite
            </div>
          </div>
        </div>

        {/* Calculation Formula & Delivery Model Guide */}
        <div className="p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#172235] font-bold">
            <Info className="w-4 h-4 text-[#2563EB]" />
            <span>Calculation Logic & Rate Synchronization</span>
          </div>
          <p className="text-[#667085] leading-relaxed">
            • <strong>Blended Rate Card (${staffingCalculation.overallBlendedDayRate}/day)</strong> represents the weighted average daily rate across all assigned Onsite & Offshore developers (Total Build Cost ÷ {staffingCalculation.totalWorkingPersonDays} Person-Days).<br />
            • <strong>Calculated Build Cost (${staffingCalculation.calculatedDevTotal.toLocaleString()})</strong> represents the total project labor investment ({workingDays} working days × developer headcounts × role rate cards).<br />
            • Switching delivery models (<em>100% Onsite</em>, <em>50/50 Balanced</em>, <em>100% Offshore</em>, <em>Global Hybrid 20/80</em>) redistributes the exact FTE headcount per role to recalculate Onsite/Offshore person-days and blended costs in real-time.
          </p>
        </div>

        {/* Staffing Allocation Table with Live Stepper Controls */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#172235] uppercase tracking-wider flex items-center gap-1.5">
              <span>Role-by-Role Staffing Allocation & Rate Breakdown</span>
            </h3>
            <button
              onClick={() => setIsRateCardModalOpen(true)}
              className="text-xs text-[#2563EB] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Settings className="w-3 h-3" /> Edit Base Rate Cards ($/day & $/hr)
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E4E7EC]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC] text-[#667085] uppercase text-[10px] font-bold">
                  <th className="p-3">Role & Discipline</th>
                  <th className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-[#172235]">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Onsite Devs</span>
                    </div>
                  </th>
                  <th className="p-3 text-right">Onsite Rate</th>
                  <th className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-[#16865C]">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Offshore Devs</span>
                    </div>
                  </th>
                  <th className="p-3 text-right">Offshore Rate</th>
                  <th className="p-3 text-center">Total FTEs</th>
                  <th className="p-3 text-right">Person-Days</th>
                  <th className="p-3 text-right">Blended Rate</th>
                  <th className="p-3 text-right">Role Total Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] text-[#263445] bg-white">
                {staffingCalculation.roleBreakdowns.map(({ role, alloc, onsiteDays, offshoreDays, onsiteCost, offshoreCost, totalRoleCost, totalRoleHeadcount, totalRoleDays, blendedRoleRate }) => {
                  return (
                    <tr key={role.id} className="hover:bg-[#F7F8FA]/70 transition-colors">
                      {/* Role Details */}
                      <td className="p-3">
                        <div className="font-bold text-[#172235]">{role.role_title}</div>
                        <div className="text-[10px] text-[#667085] flex items-center gap-1">
                          <span className="bg-[#F7F8FA] px-1.5 py-0.5 rounded border border-[#E4E7EC]">{role.category}</span>
                          <span className="hidden sm:inline truncate max-w-xs">{role.description}</span>
                        </div>
                      </td>

                      {/* Onsite Developers Stepper */}
                      <td className="p-3 text-center">
                        <div className="inline-flex items-center gap-1 bg-[#F7F8FA] border border-[#E4E7EC] rounded p-0.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateHeadcount(role.id, 'onsite', -0.5)}
                            className="p-1 hover:bg-white rounded text-[#667085] hover:text-[#172235] cursor-pointer"
                            title="Decrease Onsite headcount"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-bold text-[#172235] w-8 text-center">
                            {alloc.onsite_count}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateHeadcount(role.id, 'onsite', 0.5)}
                            className="p-1 hover:bg-white rounded text-[#667085] hover:text-[#172235] cursor-pointer"
                            title="Increase Onsite headcount"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      {/* Onsite Rate */}
                      <td className="p-3 text-right font-mono text-[#172235]">
                        ${role.onsite_day_rate}/day
                      </td>

                      {/* Offshore Developers Stepper */}
                      <td className="p-3 text-center">
                        <div className="inline-flex items-center gap-1 bg-[#F7F8FA] border border-[#E4E7EC] rounded p-0.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateHeadcount(role.id, 'offshore', -0.5)}
                            className="p-1 hover:bg-white rounded text-[#667085] hover:text-[#16865C] cursor-pointer"
                            title="Decrease Offshore headcount"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-bold text-[#16865C] w-8 text-center">
                            {alloc.offshore_count}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateHeadcount(role.id, 'offshore', 0.5)}
                            className="p-1 hover:bg-white rounded text-[#667085] hover:text-[#16865C] cursor-pointer"
                            title="Increase Offshore headcount"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      {/* Offshore Rate */}
                      <td className="p-3 text-right font-mono text-[#16865C]">
                        ${role.offshore_day_rate}/day
                      </td>

                      {/* Total Headcount */}
                      <td className="p-3 text-center font-mono font-semibold text-[#172235]">
                        {totalRoleHeadcount}
                      </td>

                      {/* Total Person Days */}
                      <td className="p-3 text-right font-mono text-[#667085]">
                        {totalRoleDays} d
                      </td>

                      {/* Blended Day Rate */}
                      <td className="p-3 text-right font-mono text-[#263445]">
                        ${blendedRoleRate}
                      </td>

                      {/* Total Role Cost */}
                      <td className="p-3 text-right font-mono font-bold text-[#172235]">
                        ${totalRoleCost.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-[#F7F8FA] border-t-2 border-[#E4E7EC] font-bold text-[#172235]">
                  <td className="p-3 text-left">Total Development Staffing</td>
                  <td className="p-3 text-center font-mono">{staffingCalculation.totalOnsiteHeadcount} Onsite</td>
                  <td className="p-3 text-right font-mono">${staffingCalculation.totalOnsiteCost.toLocaleString()}</td>
                  <td className="p-3 text-center font-mono text-[#16865C]">{staffingCalculation.totalOffshoreHeadcount} Offshore</td>
                  <td className="p-3 text-right font-mono text-[#16865C]">${staffingCalculation.totalOffshoreCost.toLocaleString()}</td>
                  <td className="p-3 text-center font-mono">{staffingCalculation.totalHeadcount} FTEs</td>
                  <td className="p-3 text-right font-mono">{staffingCalculation.totalWorkingPersonDays} d</td>
                  <td className="p-3 text-right font-mono">${staffingCalculation.overallBlendedDayRate}/d</td>
                  <td className="p-3 text-right font-mono text-base text-[#2563EB]">
                    ${staffingCalculation.calculatedDevTotal.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Visual Delivery Blend Distribution Bar */}
        <div className="space-y-2 p-4 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC]">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[#172235] flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Cost Distribution by Geography</span>
            </span>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#172235]" />
                <span>Onsite: {staffingCalculation.onsiteSharePct}% (${staffingCalculation.totalOnsiteCost.toLocaleString()})</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#16865C]" />
                <span>Offshore: {staffingCalculation.offshoreSharePct}% (${staffingCalculation.totalOffshoreCost.toLocaleString()})</span>
              </span>
            </div>
          </div>

          <div className="w-full h-3 bg-[#E4E7EC] rounded-full overflow-hidden flex">
            <div
              className="bg-[#172235] h-full transition-all duration-300"
              style={{ width: `${staffingCalculation.onsiteSharePct}%` }}
              title={`Onsite: ${staffingCalculation.onsiteSharePct}%`}
            />
            <div
              className="bg-[#16865C] h-full transition-all duration-300"
              style={{ width: `${staffingCalculation.offshoreSharePct}%` }}
              title={`Offshore: ${staffingCalculation.offshoreSharePct}%`}
            />
          </div>
        </div>
      </section>

      {/* Main Grid: Workstream Effort & Cloud Infra */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workstream Effort Breakdown */}
        <section className="bg-white rounded-lg border border-[#E4E7EC] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
            <h2 className="text-sm font-bold text-[#172235] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              <span>Workstream Deliverables Breakdown ({activeScenario?.name})</span>
            </h2>
            <span className="text-xs font-mono font-semibold text-[#172235]">
              {activeScenario?.workstream_breakdown?.reduce((acc, ws) => acc + (Number(ws.person_days) || 0), 0) || staffingCalculation.totalWorkingPersonDays} Days Total
            </span>
          </div>

          <div className="space-y-2.5">
            {(activeScenario?.workstream_breakdown || []).map((ws, i) => (
              <div key={i} className="p-3 bg-[#F7F8FA] rounded border border-[#E4E7EC] space-y-1.5 text-xs hover:border-[#CBD5E1] transition-colors">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#172235]">{ws.workstream}</span>
                  <span className="bg-white border border-[#E4E7EC] text-[#172235] font-mono font-semibold px-2 py-0.5 rounded text-[11px]">
                    {ws.person_days} Person Days
                  </span>
                </div>
                {ws.description && (
                  <p className="text-[11px] text-[#667085] leading-normal">{ws.description}</p>
                )}
                <div className="flex items-center justify-between text-[11px] text-[#667085] pt-1 border-t border-[#E4E7EC]/60">
                  <div>Rate: <span className="font-mono">${ws.blended_rate}</span>/day</div>
                  <div className="font-bold text-[#16865C] font-mono">${(ws.cost || (ws.person_days * ws.blended_rate)).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E4E7EC] flex items-center justify-between text-xs font-bold text-[#172235]">
            <span>Total Effort & Engineering Investment</span>
            <span className="text-sm text-[#2563EB] font-mono">
              ${staffingCalculation.calculatedDevTotal.toLocaleString()}
            </span>
          </div>
        </section>

        {/* Cloud Infra & OpEx Items */}
        <section className="bg-white rounded-lg border border-[#E4E7EC] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
            <h2 className="text-sm font-bold text-[#172235] flex items-center gap-2">
              <Server className="w-4 h-4 text-[#2563EB]" />
              <span>Cloud Infrastructure Itemization ({activeScenario?.name})</span>
              {costModel.cloud_provider && (
                <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
                  {costModel.cloud_provider}
                </span>
              )}
            </h2>
            <span className="text-xs font-mono font-semibold text-[#16865C]">
              ${totalMonthlyInfra.toLocaleString()}/mo
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC] text-[#667085] uppercase text-[10px] font-bold">
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Item / Service</th>
                  <th className="p-2.5 text-right">Est. Monthly</th>
                  <th className="p-2.5">Operational Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] text-[#263445]">
                {scenarioInfra.map((item, i) => (
                  <tr key={i} className="hover:bg-[#F7F8FA]">
                    <td className="p-2.5 font-medium text-[#172235]">{item.category}</td>
                    <td className="p-2.5">{item.item}</td>
                    <td className="p-2.5 text-right font-bold text-[#16865C] font-mono">
                      ${item.estimated_monthly?.toLocaleString()}
                    </td>
                    <td className="p-2.5 text-[#667085] text-[11px]">{item.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between text-xs">
            <span className="text-[#667085]">Annualized Cloud Infrastructure:</span>
            <span className="font-bold text-[#172235] font-mono">${(totalMonthlyInfra * 12).toLocaleString()}/year</span>
          </div>
        </section>
      </div>

      {/* Interactive LLM Token Cost Simulator Card */}
      <section className="bg-white rounded-lg border border-[#E4E7EC] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E4E7EC] gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#172235]">Interactive LLM Token Cost Simulator</h2>
                <span className="bg-[#F7F8FA] border border-[#E4E7EC] text-[#263445] text-[10px] font-bold px-2 py-0.5 rounded">
                  Calibrated to {activeScenario?.name}
                </span>
              </div>
              <p className="text-xs text-[#667085]">
                Simulate monthly LLM API consumption based on request volume, context length, and enterprise model rates.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isCustomTuned && (
              <button
                onClick={handleResetToScenarioDefaults}
                className="text-xs text-[#2563EB] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Reset to {activeScenario?.name} Defaults
              </button>
            )}
            <div className="flex items-center gap-1.5 text-xs">
              <label htmlFor="model-select" className="text-[#667085] font-medium">Model:</label>
              <select
                id="model-select"
                value={selectedModel}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  setIsCustomTuned(true);
                }}
                className="bg-[#F7F8FA] border border-[#E4E7EC] rounded px-2.5 py-1.5 font-medium text-[#172235] text-xs focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                <option value="gpt-4o-mini">OpenAI GPT-4o mini (Recommended)</option>
                <option value="gemini-flash">Google Gemini 1.5 Flash</option>
                <option value="gemini-pro">Google Gemini 1.5 Pro</option>
                <option value="gpt4o">OpenAI GPT-4o Enterprise</option>
                <option value="claude-sonnet">Anthropic Claude 3.5 Sonnet</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Sliders */}
          <div className="space-y-4 lg:col-span-2 text-xs">
            {/* Control 1: Calls per day */}
            <div className="space-y-2 p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC]">
              <div className="flex justify-between items-center font-bold text-[#172235]">
                <label htmlFor="calls-slider" className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Daily LLM Request Volume</span>
                </label>
                <span className="text-[#2563EB] font-mono text-sm">{callsPerDay.toLocaleString()} calls / day</span>
              </div>
              <input
                id="calls-slider"
                type="range"
                min="100"
                max="50000"
                step="250"
                value={callsPerDay}
                onChange={(e) => {
                  setCallsPerDay(Number(e.target.value));
                  setIsCustomTuned(true);
                }}
                className="w-full accent-[#2563EB] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#667085] font-mono">
                <span>100 / day (Pilot)</span>
                <span>5,000 / day (Production)</span>
                <span>50,000 / day (Global Scale)</span>
              </div>
            </div>

            {/* Control 2: Input tokens */}
            <div className="space-y-2 p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC]">
              <div className="flex justify-between items-center font-bold text-[#172235]">
                <label htmlFor="input-tokens-slider">Avg. Input Context Tokens per Request</label>
                <span className="text-[#172235] font-mono text-sm">{avgInputTokens.toLocaleString()} tokens</span>
              </div>
              <input
                id="input-tokens-slider"
                type="range"
                min="500"
                max="25000"
                step="250"
                value={avgInputTokens}
                onChange={(e) => {
                  setAvgInputTokens(Number(e.target.value));
                  setIsCustomTuned(true);
                }}
                className="w-full accent-[#2563EB] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#667085] font-mono">
                <span>500 (Short prompt)</span>
                <span>5,000 (RAG context & docs)</span>
                <span>25,000 (Large transcripts/logs)</span>
              </div>
            </div>

            {/* Control 3: Output tokens */}
            <div className="space-y-2 p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC]">
              <div className="flex justify-between items-center font-bold text-[#172235]">
                <label htmlFor="output-tokens-slider">Avg. Output Generation Tokens per Response</label>
                <span className="text-[#172235] font-mono text-sm">{avgOutputTokens.toLocaleString()} tokens</span>
              </div>
              <input
                id="output-tokens-slider"
                type="range"
                min="100"
                max="4000"
                step="50"
                value={avgOutputTokens}
                onChange={(e) => {
                  setAvgOutputTokens(Number(e.target.value));
                  setIsCustomTuned(true);
                }}
                className="w-full accent-[#2563EB] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#667085] font-mono">
                <span>100 (Classification/JSON)</span>
                <span>1,000 (Structured report)</span>
                <span>4,000 (Full document synthesis)</span>
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="bg-[#172235] text-white rounded-lg p-5 flex flex-col justify-between space-y-4 border border-[#263445] shadow-xs">
            <div className="space-y-2">
              <span className="text-[10px] text-[#98A2B3] uppercase tracking-wider font-bold block flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                Estimated LLM API Expense
              </span>
              <div className="text-3xl font-extrabold text-[#60A5FA] font-mono">
                ${monthlyCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <span className="text-xs font-normal text-[#CBD5E1]"> / month</span>
              </div>
              <div className="text-xs text-[#CBD5E1] pt-1">
                Annualized Run-Rate: <span className="font-bold text-white font-mono">${annualCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-[#CBD5E1] py-2 border-y border-[#263445]">
              <div className="flex justify-between">
                <span className="text-[#98A2B3]">Cost per request:</span>
                <span className="font-mono text-white font-medium">${costPerCall.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#98A2B3]">Daily input tokens:</span>
                <span className="font-mono text-white">{dailyInputM.toFixed(2)}M (${dailyInputCost.toFixed(2)}/day)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#98A2B3]">Daily output tokens:</span>
                <span className="font-mono text-white">{dailyOutputM.toFixed(2)}M (${dailyOutputCost.toFixed(2)}/day)</span>
              </div>
            </div>

            <div className="text-[11px] text-[#98A2B3] space-y-1">
              <div>Provider: <span className="text-white font-medium">{currentRate.provider}</span></div>
              <div>Model: <span className="text-white font-medium">{currentRate.name}</span></div>
              <div className="flex justify-between text-[10px] text-[#667085] pt-1">
                <span>In: ${currentRate.inputPerM}/1M</span>
                <span>Out: ${currentRate.outputPerM}/1M</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Assumptions & Drivers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cost Assumptions */}
        <section className="bg-white rounded-lg border border-[#E4E7EC] p-5 space-y-3">
          <h3 className="text-xs font-bold text-[#172235] uppercase tracking-wider">
            Cost Model Assumptions & Rate Cards
          </h3>
          <ul className="space-y-2 text-xs text-[#263445]">
            {(costModel.cost_assumptions || []).map((asm, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                <span>{asm}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Cost Drivers & Sensitivity */}
        <section className="bg-white rounded-lg border border-[#E4E7EC] p-5 space-y-3">
          <h3 className="text-xs font-bold text-[#172235] uppercase tracking-wider">
            Key Cost Sensitivity Drivers
          </h3>
          <ul className="space-y-2 text-xs text-[#263445]">
            {(costModel.cost_drivers_sensitivity || []).map((drv, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16865C] mt-1.5 shrink-0" />
                <span>{drv}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Disclaimer */}
      {costModel.disclaimer && (
        <div className="p-3.5 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] text-[11px] text-[#667085] leading-relaxed">
          <strong className="text-[#172235]">Estimation Disclaimer: </strong>
          {costModel.disclaimer}
        </div>
      )}
    </div>
  );
};
