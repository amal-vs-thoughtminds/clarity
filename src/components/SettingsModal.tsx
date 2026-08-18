import React, { useState } from 'react';
import { Settings, Shield, Cpu, Key, X, Check, DollarSign, Globe, Building2, Sliders } from 'lucide-react';
import { RateCardConfigModal } from './RateCardConfigModal.js';
import { loadRateCardConfig, saveRateCardConfig } from '../utils/rateCardDefaults.js';
import { RateCardConfig } from '../types/rate_card.js';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: { llm_provider: string; has_gemini_key: boolean; model: string } | null;
  onOpenRateCardConfig?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, config, onOpenRateCardConfig }) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'rates'>('architecture');
  const [rateCardConfig, setRateCardConfig] = useState<RateCardConfig>(loadRateCardConfig);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);

  if (!isOpen) return null;

  const avgOnsite = Math.round(rateCardConfig.roles.reduce((a, b) => a + b.onsite_day_rate, 0) / (rateCardConfig.roles.length || 1));
  const avgOffshore = Math.round(rateCardConfig.roles.reduce((a, b) => a + b.offshore_day_rate, 0) / (rateCardConfig.roles.length || 1));

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-xl border border-[#E4E7EC] shadow-2xl max-w-lg w-full overflow-hidden space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-base font-bold text-[#172235]">Enterprise System Settings</h2>
            </div>
            <button onClick={onClose} className="text-[#667085] hover:text-[#172235] cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Settings Tabs */}
          <div className="flex border-b border-[#E4E7EC] text-xs">
            <button
              onClick={() => setActiveTab('architecture')}
              className={`pb-2 px-3 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'architecture'
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-[#667085] hover:text-[#172235]'
              }`}
            >
              AI & Architecture
            </button>
            <button
              onClick={() => setActiveTab('rates')}
              className={`pb-2 px-3 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'rates'
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-[#667085] hover:text-[#172235]'
              }`}
            >
              Rate Cards & Delivery Benchmarks
            </button>
          </div>

          {activeTab === 'architecture' && (
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] space-y-1">
                <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">Active LLM Provider</span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#172235] text-sm uppercase">{config?.llm_provider || 'Gemini'}</span>
                  <span className="bg-[#E6F4ED] text-[#16865C] font-semibold text-[10px] px-2 py-0.5 rounded border border-[#16865C]/30 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Server Proxy Active
                  </span>
                </div>
              </div>

              <div className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] space-y-1">
                <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">Default Foundation Model</span>
                <div className="font-mono text-[#263445] font-semibold">{config?.model || 'gemini-3.7-flash'}</div>
              </div>

              <div className="p-3 bg-[#EFF6FF] rounded-lg border border-[#2563EB]/30 space-y-1">
                <div className="flex items-center gap-2 text-[#2563EB] font-bold">
                  <Shield className="w-4 h-4" />
                  <span>Enterprise API Key Management</span>
                </div>
                <p className="text-[#263445] text-[11px] leading-relaxed">
                  API Keys are securely sourced from server environment variables (<code className="font-mono text-[#2563EB]">GEMINI_API_KEY</code>). Client browsers never receive or expose secrets.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'rates' && (
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E4E7EC] space-y-2">
                <span className="text-[10px] font-bold text-[#667085] uppercase tracking-wider block">Current Standard Rate Card</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-white rounded border border-[#E4E7EC]">
                    <div className="text-[10px] text-[#667085] flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-[#172235]" /> Onsite (US/EU)
                    </div>
                    <div className="font-bold text-sm text-[#172235] font-mono">${avgOnsite}/day</div>
                    <div className="text-[10px] text-[#667085]">~${Math.round(avgOnsite / 8)}/hour</div>
                  </div>

                  <div className="p-2 bg-white rounded border border-[#E4E7EC]">
                    <div className="text-[10px] text-[#667085] flex items-center gap-1">
                      <Globe className="w-3 h-3 text-[#16865C]" /> Offshore (GDC)
                    </div>
                    <div className="font-bold text-sm text-[#16865C] font-mono">${avgOffshore}/day</div>
                    <div className="text-[10px] text-[#667085]">~${Math.round(avgOffshore / 8)}/hour</div>
                  </div>
                </div>

                <div className="text-[11px] text-[#667085]">
                  Includes {rateCardConfig.roles.length} standard disciplines: AI Architects, ML Engineers, Full-Stack Developers, QA, and SecOps.
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsRateModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] font-bold rounded-lg border border-[#2563EB]/30 transition-colors cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                <span>Open Full Rate Card Configurator</span>
              </button>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={onClose}
              className="w-full py-2 bg-[#172235] text-white font-semibold rounded-lg text-xs hover:bg-[#263445] transition-colors cursor-pointer"
            >
              Close Settings
            </button>
          </div>
        </div>
      </div>

      <RateCardConfigModal
        isOpen={isRateModalOpen}
        onClose={() => {
          setIsRateModalOpen(false);
          setRateCardConfig(loadRateCardConfig());
        }}
        rateCardConfig={rateCardConfig}
        onUpdateRateCard={(updated) => {
          setRateCardConfig(updated);
          saveRateCardConfig(updated);
        }}
      />
    </>
  );
};
