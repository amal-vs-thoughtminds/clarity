import React, { useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  Settings,
  Plus,
  Building2,
  LogOut,
  Zap,
  Menu,
  FileCode2,
  FolderOpen,
} from 'lucide-react';
import { Project, UserAccount } from '../types/index.js';
import { CreditBadge } from './CreditBadge.js';

interface HeaderProps {
  currentProject: Project | null;
  activeTab: string;
  onLoadSeedDemo: () => void;
  onNewProject: () => void;
  onOpenSettings: () => void;
  onOpenCreditModal: () => void;
  currentUser: UserAccount | null;
  onLogout: () => void;
  onToggleMobileMenu: () => void;
  config?: { llm_provider: string; has_gemini_key: boolean; model: string } | null;
}

export const Header: React.FC<HeaderProps> = ({
  currentProject,
  activeTab,
  onLoadSeedDemo,
  onNewProject,
  onOpenSettings,
  onOpenCreditModal,
  currentUser,
  onLogout,
  onToggleMobileMenu,
}) => {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const getTabName = (tab: string) => {
    switch (tab) {
      case 'landing':
        return 'Get Started';
      case 'dashboard':
        return 'Projects Portfolio';
      case 'discovery':
        return 'Discovery Workspace';
      case 'usecase':
        return 'Use Case Blueprint';
      case 'cost':
        return 'Cost Model & ROI';
      case 'sales':
        return 'Sales Playbook';
      case 'market':
        return 'Market Intelligence';
      case 'scorecard':
        return 'Opportunity Scorecard';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-2xs no-print">
      <div className="w-full px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu Trigger & Context Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-xs truncate">
            <span className="text-slate-400 font-medium hidden sm:inline">Workspace</span>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <span className="text-slate-800 font-semibold truncate text-sm">
              {getTabName(activeTab)}
            </span>
            {currentProject && activeTab !== 'dashboard' && activeTab !== 'landing' && (
              <>
                <span className="text-slate-300 hidden md:inline">•</span>
                <span className="text-slate-500 font-normal truncate hidden md:inline max-w-xs">
                  {currentProject.title}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Action Stream */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* AI Credit Wallet Badge */}
          <CreditBadge onClick={onOpenCreditModal} />

          {/* Seed Demo Trigger */}
          <button
            onClick={onLoadSeedDemo}
            className="hidden md:flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100/80 text-blue-600 border border-blue-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
            title="Load ready-made demo solution for Churn Early Warning Assistant"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load Demo</span>
          </button>

          {/* New Project CTA */}
          <button
            onClick={onNewProject}
            className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-2xs hover:shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Use Case</span>
          </button>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Model & Key Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* User Profile Avatar & Menu */}
          {currentUser && (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                title={`${currentUser.full_name} (${currentUser.organization.name})`}
              >
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {currentUser.full_name.charAt(0)}
                </div>
                <span className="font-semibold text-xs hidden lg:inline max-w-[120px] truncate">
                  {currentUser.organization.name}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute top-full right-0 mt-1 w-64 bg-white rounded-xl border border-slate-200 shadow-xl py-2 z-50 text-xs divide-y divide-slate-100">
                  {/* Profile Header */}
                  <div className="px-3.5 py-2.5">
                    <p className="font-bold text-slate-900">{currentUser.full_name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-blue-600 font-medium">
                      <Building2 className="w-3 h-3" />
                      <span>{currentUser.organization.name}</span>
                    </div>
                  </div>

                  {/* Organization Tech Summary */}
                  <div className="px-3.5 py-2 space-y-1 bg-slate-50">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Industry:</span>
                      <span className="font-medium text-slate-800 truncate max-w-[120px]">
                        {currentUser.organization.industry}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Cloud:</span>
                      <span className="font-medium text-slate-800">
                        {currentUser.organization.primary_cloud}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="py-1">
                    <button
                      onClick={() => {
                        onOpenCreditModal();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Zap className="w-3.5 h-3.5 text-blue-600" />
                      <span>AI Credit & Token Ledger</span>
                    </button>

                    <button
                      onClick={() => {
                        onOpenSettings();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-500" />
                      <span>AI Model & Architecture Config</span>
                    </button>
                  </div>

                  {/* Sign Out */}
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Switch Account / Re-onboard</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
