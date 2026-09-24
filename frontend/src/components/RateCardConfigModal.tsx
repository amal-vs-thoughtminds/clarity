import React, { useState } from 'react';
import { DollarSign, Globe, Shield, RefreshCw, X, Check, Building2, UserCheck, HelpCircle, Save } from 'lucide-react';
import { RateCardConfig, RoleRate } from '../types/rate_card.js';
import { DEFAULT_ROLE_RATES, saveRateCardConfig, resetRateCardConfig } from '../utils/rateCardDefaults.js';
import { formatUSD } from '../utils/format.js';

interface RateCardConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  rateCardConfig: RateCardConfig;
  onUpdateRateCard: (updated: RateCardConfig) => void;
}

export const RateCardConfigModal: React.FC<RateCardConfigModalProps> = ({
  isOpen,
  onClose,
  rateCardConfig,
  onUpdateRateCard,
}) => {
  const [roles, setRoles] = useState<RoleRate[]>(rateCardConfig.roles || DEFAULT_ROLE_RATES);
  const [workingHours, setWorkingHours] = useState<number>(rateCardConfig.working_hours_per_day || 8);
  const [viewUnit, setViewUnit] = useState<'day' | 'hour'>('day');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleRateChange = (id: string, field: 'onsite_day_rate' | 'offshore_day_rate', val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : val);
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (viewUnit === 'hour') {
          // If in hour view, convert to day rate
          return {
            ...r,
            [field]: Math.round(safeVal * workingHours),
          };
        }
        return {
          ...r,
          [field]: safeVal,
        };
      })
    );
    setSaveSuccess(false);
  };

  const handleSave = () => {
    const updated: RateCardConfig = {
      currency: 'USD',
      working_hours_per_day: workingHours,
      roles,
    };
    saveRateCardConfig(updated);
    onUpdateRateCard(updated);
    setSaveSuccess(true);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  const handleReset = () => {
    const reset = resetRateCardConfig();
    setRoles(reset.roles);
    setWorkingHours(reset.working_hours_per_day);
    onUpdateRateCard(reset);
    setSaveSuccess(false);
  };

  // Average blended metrics across roles
  const avgOnsiteDay = Math.round(roles.reduce((a, b) => a + b.onsite_day_rate, 0) / (roles.length || 1));
  const avgOffshoreDay = Math.round(roles.reduce((a, b) => a + b.offshore_day_rate, 0) / (roles.length || 1));
  const avgOffshoreSavingsPct = avgOnsiteDay > 0 ? Math.round(((avgOnsiteDay - avgOffshoreDay) / avgOnsiteDay) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-[#E4E7EC] shadow-2xl max-w-4xl w-full my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-[#E4E7EC] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] border border-[#2563EB]/20">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#172235]">Enterprise Rate Card Configuration</h2>
                <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#2563EB]/30 uppercase">
                  Onsite / Offshore Rates
                </span>
              </div>
              <p className="text-xs text-[#667085]">
                Configure standard standard day and hourly rate cards by engineering discipline to power bottom-up cost calculations.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-[#667085] hover:text-[#172235] p-1.5 rounded-md hover:bg-[#F7F8FA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Summary Bar & Unit Toggle */}
        <div className="bg-[#F7F8FA] px-6 py-3.5 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-4 shrink-0 text-xs">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#172235]" />
              <span className="text-[#667085]">Avg. Onsite Rate:</span>
              <span className="font-bold text-[#172235] font-mono">
                {formatUSD(viewUnit === 'day' ? avgOnsiteDay : Math.round(avgOnsiteDay / workingHours))}/{viewUnit}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#16865C]" />
              <span className="text-[#667085]">Avg. Offshore Rate:</span>
              <span className="font-bold text-[#16865C] font-mono">
                {formatUSD(viewUnit === 'day' ? avgOffshoreDay : Math.round(avgOffshoreDay / workingHours))}/{viewUnit}
              </span>
            </div>
            <span className="bg-[#E6F4ED] text-[#16865C] border border-[#16865C]/30 text-[10px] font-bold px-2 py-0.5 rounded hidden md:inline">
              ~{avgOffshoreSavingsPct}% Global Delivery Arbitrage
            </span>
          </div>

          {/* Unit Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-[#667085] font-medium">Rate Display:</span>
            <div className="inline-flex bg-white p-0.5 rounded-lg border border-[#E4E7EC]">
              <button
                type="button"
                onClick={() => setViewUnit('day')}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  viewUnit === 'day' ? 'bg-[#172235] text-white' : 'text-[#667085] hover:text-[#172235]'
                }`}
              >
                Day Rates ($/day)
              </button>
              <button
                type="button"
                onClick={() => setViewUnit('hour')}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  viewUnit === 'hour' ? 'bg-[#172235] text-white' : 'text-[#667085] hover:text-[#172235]'
                }`}
              >
                Hourly Rates ($/hr)
              </button>
            </div>
          </div>
        </div>

        {/* Roles Table */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="overflow-x-auto rounded-lg border border-[#E4E7EC]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC] text-[#667085] uppercase text-[10px] font-bold">
                  <th className="p-3">Role & Discipline</th>
                  <th className="p-3">Scope Responsibility</th>
                  <th className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1 text-[#172235]">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Onsite Rate ({viewUnit === 'day' ? '$/Day' : '$/Hr'})</span>
                    </div>
                  </th>
                  <th className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1 text-[#16865C]">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Offshore Rate ({viewUnit === 'day' ? '$/Day' : '$/Hr'})</span>
                    </div>
                  </th>
                  <th className="p-3 text-center">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] text-[#263445] bg-white">
                {roles.map((role) => {
                  const onsiteVal = viewUnit === 'day' ? role.onsite_day_rate : Math.round(role.onsite_day_rate / workingHours);
                  const offshoreVal = viewUnit === 'day' ? role.offshore_day_rate : Math.round(role.offshore_day_rate / workingHours);
                  const savingsPct = role.onsite_day_rate > 0
                    ? Math.round(((role.onsite_day_rate - role.offshore_day_rate) / role.onsite_day_rate) * 100)
                    : 0;

                  return (
                    <tr key={role.id} className="hover:bg-[#F7F8FA]/80 transition-colors">
                      <td className="p-3">
                        <div className="font-bold text-[#172235]">{role.role_title}</div>
                        <span className="text-[10px] text-[#667085] bg-[#F7F8FA] px-1.5 py-0.5 rounded border border-[#E4E7EC] inline-block mt-0.5">
                          {role.category}
                        </span>
                      </td>

                      <td className="p-3 text-[11px] text-[#667085] max-w-xs leading-relaxed">
                        {role.description}
                      </td>

                      {/* Onsite Input */}
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-[#667085] font-mono">$</span>
                          <input
                            type="number"
                            min="0"
                            step={viewUnit === 'day' ? '25' : '5'}
                            value={onsiteVal}
                            onChange={(e) => handleRateChange(role.id, 'onsite_day_rate', Number(e.target.value))}
                            className="w-24 bg-white border border-[#E4E7EC] rounded px-2 py-1 text-right font-mono font-bold text-[#172235] focus:outline-none focus:border-[#2563EB]"
                          />
                        </div>
                      </td>

                      {/* Offshore Input */}
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-[#667085] font-mono">$</span>
                          <input
                            type="number"
                            min="0"
                            step={viewUnit === 'day' ? '25' : '5'}
                            value={offshoreVal}
                            onChange={(e) => handleRateChange(role.id, 'offshore_day_rate', Number(e.target.value))}
                            className="w-24 bg-white border border-[#E4E7EC] rounded px-2 py-1 text-right font-mono font-bold text-[#16865C] focus:outline-none focus:border-[#16865C]"
                          />
                        </div>
                      </td>

                      <td className="p-3 text-center">
                        <span className="bg-[#E6F4ED] text-[#16865C] font-mono font-bold text-[10px] px-2 py-0.5 rounded">
                          -{savingsPct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-[#EFF6FF] rounded-lg border border-[#2563EB]/30 flex items-start gap-2.5 text-xs text-[#263445]">
            <HelpCircle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Enterprise Standard Benchmarks: </strong>
              Onsite rates reflect US/EU enterprise architect and principal engineers. Offshore rates reflect premier Global Delivery Centers (e.g., India / LATAM / Eastern Europe) with standard 8 working hours per person-day.
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-5 border-t border-[#E4E7EC] bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-[#667085] hover:text-[#172235] font-medium flex items-center gap-1.5 cursor-pointer py-1.5 px-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset to Standard Enterprise Defaults</span>
          </button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 border border-[#E4E7EC] text-xs font-semibold text-[#263445] rounded-lg hover:bg-[#F7F8FA] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4" /> Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save & Apply Rate Card
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
