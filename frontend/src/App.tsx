import React, { useState, useEffect } from 'react';
import { api } from './services/api.js';
import { authService } from './services/authService.js';
// AI TOKEN USAGE (disabled)
// import { creditService } from './services/creditService.js';
import { Project, StructuredRequirement, ChatMessage, UserAccount } from './types/index.js';
// AI TOKEN USAGE (disabled): CreditTransaction was imported here for the ledger toast
import { Sidebar } from './components/Sidebar.js';
import { Header } from './components/Header.js';
import { LandingView } from './components/LandingView.js';
import { ProjectsDashboard } from './components/ProjectsDashboard.js';
import { DiscoveryWorkspace } from './components/DiscoveryWorkspace.js';
import { UseCaseView } from './components/UseCaseView.js';
import { CostView } from './components/CostView.js';
import { SalesView } from './components/SalesView.js';
import { MarketView } from './components/MarketView.js';
import { ScorecardView } from './components/ScorecardView.js';
import { SettingsModal } from './components/SettingsModal.js';
import { OnboardingView } from './components/OnboardingView.js';
// AI TOKEN USAGE (disabled)
// import { CreditModal } from './components/CreditModal.js';
// import { CreditNotificationToast } from './components/CreditNotificationToast.js';
import { GenerationProgressPanel, GenerationTaskState } from './components/GenerationProgressPanel.js';

const GENERATION_TASK_LABELS: Record<string, string> = {
  usecase: 'Use Case Blueprint',
  cost: 'Cost Model & ROI',
  sales: 'Sales Playbook',
  market: 'Market Intelligence',
  report: 'Opportunity Scorecard',
};

const GENERATION_TASK_ORDER: Record<string, string[]> = {
  all: ['usecase', 'cost', 'sales', 'market', 'report'],
  usecase: ['usecase'],
  cost: ['cost'],
  sales: ['sales'],
  market: ['market'],
  scorecard: ['report'],
  report: ['report'],
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [config, setConfig] = useState<{ llm_provider: string; has_gemini_key: boolean; model: string } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  // AI TOKEN USAGE (disabled): credit wallet modal + last-deduction toast state
  // const [isCreditModalOpen, setIsCreditModalOpen] = useState<boolean>(false);
  // const [latestTransaction, setLatestTransaction] = useState<CreditTransaction | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signup' | 'signin'>('signup');
  const [pendingRequirement, setPendingRequirement] = useState<string | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(true);
  const [suggestedRequirements, setSuggestedRequirements] = useState<string[]>([]);
  const [generationTasks, setGenerationTasks] = useState<GenerationTaskState[] | null>(null);

  // Initialize Auth & App Data
  useEffect(() => {
    (async () => {
      try {
        const user = await authService.bootstrap();
        setCurrentUser(user);
        if (user?.onboarding_completed && user.organization?.id) {
          // AI TOKEN USAGE (disabled)
          // await creditService.refresh().catch(() => null);
          await loadInitialData(user.organization.id);
        }
      } finally {
        setIsBootstrapping(false);
      }
    })();
  }, []);

  const loadInitialData = async (organizationId?: string) => {
    try {
      setIsLoading(true);
      const [projectsData, configData, suggestions] = await Promise.all([
        api.getProjects(),
        api.getConfig().catch(() => ({
          llm_provider: 'openai',
          has_gemini_key: false,
          model: 'gpt-4o-mini',
        })),
        organizationId ? api.getSuggestions(organizationId).catch(() => []) : Promise.resolve([]),
      ]);
      setProjects(projectsData);
      setConfig(configData);
      setSuggestedRequirements(suggestions);

      if (projectsData.length > 0) {
        setCurrentProject(projectsData[0]);
        setActiveTab('dashboard');
      } else {
        setActiveTab('landing');
      }
    } catch (err: any) {
      console.error('Failed to load initial data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setProjects([]);
    setCurrentProject(null);
    setActiveTab('landing');
  };

  const startDiscoveryWithRequirement = async (requirement: string) => {
    try {
      setIsLoading(true);
      const newProj = await api.createProject(requirement);
      setProjects((prev) => [newProj, ...prev]);
      setCurrentProject(newProj);
      setActiveTab('discovery');
    } catch (err: any) {
      showError('Failed to initialize discovery session.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartDiscovery = async (requirement: string) => {
    if (!currentUser || !currentUser.onboarding_completed) {
      setPendingRequirement(requirement);
      setAuthModalMode('signup');
      setIsAuthModalOpen(true);
      return;
    }
    await startDiscoveryWithRequirement(requirement);
  };

  const handleOpenSignIn = () => {
    setAuthModalMode('signin');
    setIsAuthModalOpen(true);
  };

  const handleAuthModalComplete = async (user: UserAccount) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    // AI TOKEN USAGE (disabled)
    // await creditService.refresh().catch(() => null);
    await loadInitialData(user.organization?.id);
    if (pendingRequirement) {
      const requirement = pendingRequirement;
      setPendingRequirement(null);
      await startDiscoveryWithRequirement(requirement);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!currentProject) return;

    // AI TOKEN USAGE (disabled): discovery turns are no longer gated on credit balance
    // if (!creditService.hasEnoughCredit(creditService.getRates().DISCOVERY_TURN)) {
    //   showError('Insufficient AI Credit. Please top up your sandbox balance.');
    //   setIsCreditModalOpen(true);
    //   return;
    // }

    // Create optimistic user message
    const tempUserMsg: ChatMessage = {
      id: `msg_temp_${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    const optimisticProject: Project = {
      ...currentProject,
      chat_history: [...currentProject.chat_history, tempUserMsg],
    };

    setCurrentProject(optimisticProject);
    setProjects((prev) => prev.map((p) => (p.id === currentProject.id ? optimisticProject : p)));

    try {
      setIsLoading(true);
      const updatedProj = await api.sendDiscoveryMessage(currentProject.id, message);
      // AI TOKEN USAGE (disabled): no credit deduction / ledger toast for a discovery turn
      // const tx = await creditService.deduct({
      //   amount: creditService.getRates().DISCOVERY_TURN,
      //   action_type: 'discovery_turn',
      //   details: 'Discovery Question Turn',
      //   project_id: currentProject.id,
      //   project_title: currentProject.title,
      // });
      // if (tx) setLatestTransaction(tx);
      updateProjectState(updatedProj);
    } catch (err: any) {
      showError('Failed to process message.');
      updateProjectState(currentProject);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRequirement = async (reqState: Partial<StructuredRequirement>) => {
    if (!currentProject) return;
    try {
      setIsLoading(true);
      const updatedProj = await api.updateRequirement(currentProject.id, reqState);
      updateProjectState(updatedProj);
    } catch (err: any) {
      showError('Failed to update requirement state.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateDeliverables = async (
    type: 'all' | 'usecase' | 'cost' | 'sales' | 'market' | 'scorecard' | 'report' = 'all'
  ) => {
    if (!currentProject) return;

    // AI TOKEN USAGE (disabled): generation is no longer priced against or gated on a credit balance
    // const rates = creditService.getRates();
    // const costAmount =
    //   type === 'all'
    //     ? rates.FULL_BLUEPRINT_GEN
    //     : type === 'usecase'
    //     ? rates.USECASE_GEN
    //     : type === 'cost'
    //     ? rates.COST_MODEL_GEN
    //     : type === 'sales'
    //     ? rates.SALES_PLAYBOOK_GEN
    //     : type === 'market'
    //     ? rates.MARKET_STUDY_GEN
    //     : rates.SCORECARD_GEN;
    //
    // if (!creditService.hasEnoughCredit(costAmount)) {
    //   showError('Insufficient AI Credit to generate deliverables. Please top up your balance.');
    //   setIsCreditModalOpen(true);
    //   return;
    // }

    const taskKeys = GENERATION_TASK_ORDER[type] || ['usecase'];
    setGenerationTasks(
      taskKeys.map((task) => ({
        task,
        label: GENERATION_TASK_LABELS[task] || task,
        status: 'pending' as const,
        // AI TOKEN USAGE (disabled)
        // cost: 0,
        // inputTokens: 0,
        // outputTokens: 0,
      })),
    );

    try {
      setIsLoading(true);
      const updatedProj = await api.generateDeliverablesStream(currentProject.id, type, (evt) => {
        setGenerationTasks((prev) =>
          prev
            ? prev.map((t) =>
                t.task === evt.task
                  ? {
                      ...t,
                      status: evt.success ? 'success' : 'failed',
                      // AI TOKEN USAGE (disabled)
                      // cost: evt.cost,
                      // inputTokens: evt.tokens?.inputTokens || 0,
                      // outputTokens: evt.tokens?.outputTokens || 0,
                    }
                  : t,
              )
            : prev,
        );
        // AI TOKEN USAGE (disabled): ledger toast + wallet refresh on each completed task
        // if (evt.transaction) setLatestTransaction(evt.transaction);
        // creditService.refresh().catch(() => null);
      });
      updateProjectState(updatedProj);
      if (type === 'all' || type === 'usecase') {
        setActiveTab('usecase');
      }
    } catch (err: any) {
      showError(err.message || 'Failed to generate deliverables.');
    } finally {
      setIsLoading(false);
      setTimeout(() => setGenerationTasks(null), 4000);
    }
  };

  const handleSelectProject = (id: string) => {
    const proj = projects.find((p) => p.id === id);
    if (proj) {
      setCurrentProject(proj);
      setActiveTab('discovery');
    }
  };

  const handleNewProject = () => {
    setActiveTab('landing');
  };

  const handleDuplicateProject = async (id: string) => {
    try {
      setIsLoading(true);
      const duplicated = await api.duplicateProject(id);
      setProjects((prev) => [duplicated, ...prev]);
      setCurrentProject(duplicated);
      setActiveTab('discovery');
    } catch (err: any) {
      showError('Failed to duplicate project.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this Use Case blueprint?')) return;
    try {
      setIsLoading(true);
      await api.deleteProject(id);
      const remaining = projects.filter((p) => p.id !== id);
      setProjects(remaining);
      if (currentProject?.id === id) {
        if (remaining.length > 0) {
          setCurrentProject(remaining[0]);
          setActiveTab('dashboard');
        } else {
          setCurrentProject(null);
          setActiveTab('landing');
        }
      }
    } catch (err: any) {
      showError('Failed to delete project.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateProjectState = (proj: Project) => {
    setCurrentProject(proj);
    setProjects((prev) => prev.map((p) => (p.id === proj.id ? proj : p)));
  };

  const showError = (msg: string) => {
    setErrorToast(msg);
    setTimeout(() => setErrorToast(null), 4000);
  };

  const isAuthenticated = Boolean(currentUser && currentUser.onboarding_completed);

  // Avoid a landing-page flash while we check for an existing session.
  if (isBootstrapping) {
    return <div className="min-h-screen bg-[#F8FAFC]" />;
  }

  // Signed-out (or not-yet-onboarded) visitors see the use case entry page first;
  // signup/sign-in only appears as a popup once they try to act on it.
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans">
        <header className="bg-white border-b border-[#E2E8F0] px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A] text-base">Clarity AI</span>
            <span className="bg-[#EFF6FF] text-[#2563EB] font-semibold text-[10px] px-1.5 py-0.5 rounded border border-[#BFDBFE]">
              Multi-tenant
            </span>
          </div>
          <button
            type="button"
            onClick={handleOpenSignIn}
            className="text-xs font-semibold text-[#2563EB] border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 rounded-lg cursor-pointer"
          >
            Sign in
          </button>
        </header>

        {errorToast && (
          <div className="max-w-md mx-auto my-4 bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs font-semibold shadow-md flex items-center justify-between">
            <span>{errorToast}</span>
            <button onClick={() => setErrorToast(null)} className="cursor-pointer font-bold ml-2">
              ×
            </button>
          </div>
        )}

        <LandingView
          onStartDiscovery={handleStartDiscovery}
          isLoading={isLoading}
          suggestions={suggestedRequirements}
        />

        {isAuthModalOpen && (
          <OnboardingView
            isModal
            initialMode={authModalMode}
            onClose={() => {
              setIsAuthModalOpen(false);
              setPendingRequirement(null);
            }}
            onComplete={handleAuthModalComplete}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex font-sans">
      {/* Left-Side Navigation Sidebar */}
      <Sidebar
        currentProject={currentProject}
        allProjects={projects}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSelectProject={handleSelectProject}
        onNewProject={handleNewProject}
        onOpenSettings={() => setIsSettingsOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        config={config}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Workspace Area (Header + Tab Views) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          currentProject={currentProject}
          activeTab={activeTab}
          onNewProject={handleNewProject}
          onOpenSettings={() => setIsSettingsOpen(true)}
          currentUser={currentUser}
          onLogout={handleLogout}
          onToggleMobileMenu={() => setMobileOpen(true)}
          config={config}
        />

        <main className="flex-1 pb-12 overflow-x-hidden min-w-0">
          {errorToast && (
            <div className="max-w-md mx-auto my-4 bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs font-semibold shadow-md flex items-center justify-between">
              <span>{errorToast}</span>
              <button onClick={() => setErrorToast(null)} className="cursor-pointer font-bold ml-2">
                ×
              </button>
            </div>
          )}

          {activeTab === 'landing' && (
            <LandingView
              onStartDiscovery={handleStartDiscovery}
              isLoading={isLoading}
              suggestions={suggestedRequirements}
            />
          )}

          {activeTab === 'dashboard' && (
            <ProjectsDashboard
              projects={projects}
              onSelectProject={handleSelectProject}
              onNewProject={handleNewProject}
              onDuplicateProject={handleDuplicateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === 'discovery' && currentProject && (
            <DiscoveryWorkspace
              project={currentProject}
              onSendMessage={handleSendMessage}
              onGenerateDeliverables={handleGenerateDeliverables}
              onUpdateRequirement={handleUpdateRequirement}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'usecase' && currentProject && (
            <UseCaseView
              useCase={currentProject.artifacts?.use_case}
              onRegenerate={() => handleGenerateDeliverables('usecase')}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'cost' && currentProject && (
            <CostView
              costModel={currentProject.artifacts?.cost_model}
              onRegenerate={() => handleGenerateDeliverables('cost')}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'sales' && currentProject && (
            <SalesView
              salesPlaybook={currentProject.artifacts?.sales_playbook}
              onRegenerate={() => handleGenerateDeliverables('sales')}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'market' && currentProject && (
            <MarketView
              marketStudy={currentProject.artifacts?.market_study}
              onRegenerate={() => handleGenerateDeliverables('market')}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'scorecard' && currentProject && (
            <ScorecardView
              scorecard={currentProject.artifacts?.opportunity_scorecard}
              onRegenerate={() => handleGenerateDeliverables('scorecard')}
              isLoading={isLoading}
            />
          )}
        </main>
      </div>

      {/* AI TOKEN USAGE (disabled): Credit Wallet & Transaction Ledger Modal
      <CreditModal
        isOpen={isCreditModalOpen}
        onClose={() => setIsCreditModalOpen(false)}
      />
      */}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
      />

      {/* AI TOKEN USAGE (disabled): Real-time Credit Deduction Notification Toast
      <CreditNotificationToast
        transaction={latestTransaction}
        onOpenLedger={() => setIsCreditModalOpen(true)}
        onClose={() => setLatestTransaction(null)}
      />
      */}

      {/* Live Generation Progress (per-task completion, streamed via SSE) */}
      {generationTasks && <GenerationProgressPanel tasks={generationTasks} />}
    </div>
  );
}
