import React, { useState } from 'react';
import {
  Sparkles,
  FileText,
  DollarSign,
  Target,
  BarChart2,
  Award,
  Layers,
  ChevronDown,
  Settings,
  Plus,
  X,
  // CreditCard, // AI TOKEN USAGE (disabled)
  Building2,
  LogOut,
  FolderKanban,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Project, UserAccount } from '../types/index.js';
import logoImg from '../assets/images/usecase_planner_logo_1786963173704.jpg';
// AI TOKEN USAGE (disabled)
// import { creditService } from '../services/creditService.js';

interface SidebarProps {
  currentProject: Project | null;
  allProjects: Project[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  onOpenSettings: () => void;
  // AI TOKEN USAGE (disabled)
  // onOpenCreditModal: () => void;
  currentUser: UserAccount | null;
  onLogout: () => void;
  config: { llm_provider: string; has_gemini_key: boolean; model: string } | null;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentProject,
  allProjects,
  activeTab,
  setActiveTab,
  onSelectProject,
  onNewProject,
  onOpenSettings,
  // AI TOKEN USAGE (disabled)
  // onOpenCreditModal,
  currentUser,
  onLogout,
  config,
  mobileOpen,
  setMobileOpen,
}) => {
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  // AI TOKEN USAGE (disabled): live credit balance shown in the sidebar
  // const [creditAccount, setCreditAccount] = useState(creditService.getAccount());
  //
  // React.useEffect(() => {
  //   return creditService.subscribe((updated) => {
  //     setCreditAccount(updated);
  //   });
  // }, []);

  const navItems = [
    {
      group: 'MAIN WORKSPACE',
      items: [
        { id: 'dashboard', label: 'All Projects', icon: Layers, badge: allProjects.length ? `${allProjects.length}` : undefined },
        { id: 'discovery', label: 'Discovery Workspace', icon: Sparkles, badge: 'AI' },
      ],
    },
    {
      group: 'SOLUTION ARTIFACTS',
      items: [
        { id: 'usecase', label: 'Use Case Blueprint', icon: FileText, requiredArtifact: 'use_case' },
        { id: 'cost', label: 'Cost Model & ROI', icon: DollarSign, requiredArtifact: 'cost_model' },
        { id: 'sales', label: 'Sales Playbook', icon: Target, requiredArtifact: 'sales_playbook' },
        { id: 'market', label: 'Market Intelligence', icon: BarChart2, requiredArtifact: 'market_study' },
        { id: 'scorecard', label: 'Opportunity Scorecard', icon: Award, requiredArtifact: 'opportunity_scorecard' },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Left Sidebar Layout */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out shrink-0 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header / Brand Logo */}
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setMobileOpen(false);
              }}
              className="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
            >
              <div className="relative shrink-0">
                <img
                  src={logoImg}
                  alt="Clarity AI Logo"
                  className="w-9 h-9 object-cover rounded-xl shadow-xs border border-slate-200 group-hover:border-blue-500 transition-all"
                />
                <div className="absolute -bottom-1 -right-1 bg-blue-600 w-3.5 h-3.5 rounded-full flex items-center justify-center border-2 border-white">
                  <Sparkles className="w-2 h-2 text-white" />
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-slate-900 text-sm tracking-tight leading-tight group-hover:text-blue-600 transition-colors truncate">
                    Clarity
                  </span>
                  <span className="bg-blue-100 text-blue-700 text-[10px] font-extrabold px-1.5 py-0.2 rounded">
                    AI
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
                  Use Case Studio
                </span>
              </div>
            </button>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick CTA: Start New Blueprint */}
          <button
            onClick={() => {
              onNewProject();
              setMobileOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-xs hover:shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Use Case</span>
          </button>

          {/* Active Project Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProjectDropdownOpen(!projectDropdownOpen)}
              className="w-full flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 text-slate-800 text-xs font-medium p-2.5 rounded-lg border border-slate-200/80 transition-colors cursor-pointer text-left"
            >
              <div className="truncate pr-1.5">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">
                  Active Project
                </span>
                <span className="truncate text-xs text-slate-900 font-semibold block">
                  {currentProject ? currentProject.title : 'Select a project...'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {projectDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-xl py-1 z-50">
                <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex justify-between items-center">
                  <span>Your Projects</span>
                  <span className="text-slate-500">{allProjects.length}</span>
                </div>
                <div className="max-h-52 overflow-y-auto">
                  {allProjects.length === 0 ? (
                    <div className="px-3 py-3 text-xs text-slate-400 text-center">No projects yet</div>
                  ) : (
                    allProjects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProject(p.id);
                          setProjectDropdownOpen(false);
                          setMobileOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center justify-between transition-colors ${
                          currentProject?.id === p.id ? 'bg-blue-50/80 text-blue-600 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        <span className="truncate">{p.title}</span>
                        {p.artifacts?.use_case ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-1.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-slate-300 shrink-0 ml-1.5" />
                        )}
                      </button>
                    ))
                  )}
                </div>
                <div className="border-t border-slate-100 p-1.5">
                  <button
                    onClick={() => {
                      onNewProject();
                      setProjectDropdownOpen(false);
                      setMobileOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 text-xs text-blue-600 font-semibold hover:bg-blue-50 py-1.5 rounded transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Create New Project
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Middle Navigation Links Stream */}
        <div className="flex-1 px-3 py-3 overflow-y-auto space-y-5">
          {navItems.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 block">
                {group.group}
              </span>
              <div className="space-y-0.5 pt-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isAvailable =
                    !('requiredArtifact' in item) ||
                    (currentProject?.artifacts as any)?.[item.requiredArtifact as string];
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (isAvailable || item.id === 'discovery' || item.id === 'dashboard') {
                          setActiveTab(item.id);
                          setMobileOpen(false);
                        }
                      }}
                      disabled={!isAvailable && item.id !== 'discovery' && item.id !== 'dashboard'}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : isAvailable
                          ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                          : 'text-slate-400 opacity-50 cursor-not-allowed hover:bg-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {!isAvailable && item.id !== 'discovery' && item.id !== 'dashboard' && (
                        <span className="text-[9px] text-slate-400 bg-slate-100 px-1 py-0.2 rounded font-normal">
                          Pending
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* AI TOKEN USAGE (disabled): Quick Credit Sandbox Balance Card
          <div className="pt-2 px-1">
            <button
              onClick={onOpenCreditModal}
              className="w-full bg-gradient-to-br from-blue-50/70 to-indigo-50/50 hover:from-blue-100/70 hover:to-indigo-100/60 border border-blue-200/70 rounded-xl p-2.5 text-left transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  AI Credit Sandbox
                </span>
                <span className="text-[10px] text-blue-600 font-semibold group-hover:underline">
                  Top-up
                </span>
              </div>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-extrabold text-slate-900 font-mono">
                  ${creditAccount.available_balance.toFixed(4)}
                </span>
                <span className="text-[10px] text-slate-500">remaining</span>
              </div>
              <div className="w-full bg-blue-200/60 h-1.5 rounded-full overflow-hidden mt-1.5">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (creditAccount.available_balance / 1.0) * 100)}%` }}
                />
              </div>
            </button>
          </div>
          */}
        </div>

        {/* Bottom System & User Info */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/70 space-y-2">
          {/* AI Status Badge */}
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center justify-between p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700 transition-colors cursor-pointer"
            title="Configure AI Engine & API Keys"
          >
            <div className="flex items-center gap-2 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="font-mono text-[11px] font-medium text-slate-800 truncate">
                {config?.model || 'gpt-4o-mini'}
              </span>
            </div>
            <Settings className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 shrink-0" />
          </button>

          {/* User / Workspace Footer */}
          {currentUser && (
            <div className="flex items-center justify-between p-1.5 rounded-lg text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {currentUser.full_name.charAt(0)}
                </div>
                <div className="truncate text-left">
                  <span className="font-bold text-slate-900 text-xs block truncate leading-tight">
                    {currentUser.full_name}
                  </span>
                  <span className="text-[10px] text-slate-500 block truncate">
                    {currentUser.organization?.name || 'Enterprise'}
                  </span>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                title="Sign out / Switch user"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
