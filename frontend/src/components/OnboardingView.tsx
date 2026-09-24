import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Building2,
  User,
  Mail,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  Zap,
  Send,
  Globe,
  Lock,
  X,
} from 'lucide-react';
import {
  UserAccount,
  OrganizationProfile,
  OnboardingChatTurn,
} from '../types/index.js';
import { authService } from '../services/authService.js';
// AI TOKEN USAGE (disabled)
// import { creditService } from '../services/creditService.js';
import { api } from '../services/api.js';

interface OnboardingViewProps {
  onComplete: (user: UserAccount) => void;
  /** Render as a centered popup overlay (used when a signed-out visitor tries to act on the landing page) instead of a full page. */
  isModal?: boolean;
  /** Only relevant when isModal is true — lets the visitor dismiss the popup without completing signup. */
  onClose?: () => void;
  initialMode?: 'signup' | 'signin';
}

const emptyOrg = (): OrganizationProfile => ({
  id: '',
  name: '',
  domain: '',
  industry: '',
  size: '',
  tech_stack: [],
  primary_cloud: '',
  strategic_goals: [],
  compliance_standards: [],
  data_maturity: 'Emerging',
  summary: '',
  created_at: new Date().toISOString(),
});

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onComplete,
  isModal = false,
  onClose,
  initialMode = 'signup',
}) => {
  const [mode, setMode] = useState<'signup' | 'signin'>(initialMode);
  const [step, setStep] = useState<'account' | 'org' | 'ai_chat'>('account');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [industry, setIndustry] = useState('');
  const [size, setSize] = useState('');
  const [primaryCloud, setPrimaryCloud] = useState('');
  const [summary, setSummary] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);

  const [messages, setMessages] = useState<OnboardingChatTurn[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [suggestedChips, setSuggestedChips] = useState<string[]>([]);
  const [orgProfile, setOrgProfile] = useState<OrganizationProfile>(emptyOrg());
  const [completeness, setCompleteness] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    const existing = authService.getUser();
    if (existing && authService.getNeedsOrganization()) {
      setFullName(existing.full_name);
      setEmail(existing.email);
      setStep('org');
    } else if (existing && !existing.onboarding_completed && existing.organization?.id) {
      setOrgProfile(existing.organization);
      setStep('ai_chat');
    }
  }, []);

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsBusy(true);
    try {
      if (mode === 'signup') {
        if (!fullName.trim() || !email.trim() || password.length < 8) {
          throw new Error('Name, email, and password (8+ chars) are required');
        }
        const result = await authService.signUp({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          role_title: roleTitle.trim() || undefined,
        });
        // AI TOKEN USAGE (disabled)
        // await creditService.refresh().catch(() => null);
        if (result.needsOrganization) {
          setStep('org');
        } else if (result.user) {
          onComplete(result.user);
        } else {
          setStep('org');
        }
      } else {
        const result = await authService.signIn({
          email: email.trim(),
          password,
        });
        // AI TOKEN USAGE (disabled)
        // await creditService.refresh().catch(() => null);
        if (result.needsOrganization) {
          setStep('org');
        } else if (result.user) {
          onComplete(result.user);
        }
      }
    } catch (err: any) {
      setFormError(err.message || 'Authentication failed');
    } finally {
      setIsBusy(false);
    }
  };

  const handleEnrich = async () => {
    if (!websiteUrl.trim() && !companyName.trim()) return;
    setIsBusy(true);
    setFormError(null);
    try {
      const result = await authService.enrichOrganization({
        name: companyName.trim() || undefined,
        websiteUrl: websiteUrl.trim() || undefined,
      });
      const draft = result.draft || {};
      setCompanyName(draft.name || companyName);
      setWebsiteUrl(draft.website_url || websiteUrl);
      setIndustry(draft.industry || industry);
      setSize(draft.size || size);
      setPrimaryCloud(draft.primary_cloud || primaryCloud);
      setSummary(draft.summary || summary);
      setMissingFields(result.missing_fields || []);
      setOrgProfile((prev) => ({
        ...prev,
        name: draft.name || prev.name,
        domain: draft.domain || prev.domain,
        industry: draft.industry || prev.industry,
        size: draft.size || prev.size,
        tech_stack: draft.tech_stack || prev.tech_stack,
        primary_cloud: draft.primary_cloud || prev.primary_cloud,
        strategic_goals: draft.strategic_goals || prev.strategic_goals,
        compliance_standards: draft.compliance_standards || prev.compliance_standards,
        data_maturity: draft.data_maturity || prev.data_maturity,
        summary: draft.summary || prev.summary,
      }));
    } catch (err: any) {
      setFormError(err.message || 'Could not enrich company from website');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!companyName.trim()) {
      setFormError('Organization name is required');
      return;
    }
    if (!websiteUrl.trim() && (!industry.trim() || !size.trim() || !primaryCloud.trim())) {
      setFormError(
        'Provide a website URL to auto-fetch details, or fill industry, size, and primary cloud manually.',
      );
      return;
    }

    setIsBusy(true);
    try {
      const user = await authService.createOrganization({
        name: companyName.trim(),
        websiteUrl: websiteUrl.trim() || undefined,
        industry: industry.trim() || undefined,
        size: size.trim() || undefined,
        primaryCloud: primaryCloud.trim() || undefined,
        summary: summary.trim() || undefined,
        techStack: orgProfile.tech_stack,
        strategicGoals: orgProfile.strategic_goals,
        complianceStandards: orgProfile.compliance_standards,
        dataMaturity: orgProfile.data_maturity,
        domain: orgProfile.domain,
      });
      setOrgProfile(user.organization);
      const greeting: OnboardingChatTurn = {
        id: 'msg_greet',
        role: 'assistant',
        content: `Welcome, ${user.full_name.split(' ')[0]}! Your organization "${user.organization.name}" is set up. I can refine industry focus, tech stack, and strategic AI goals so blueprints stay tenant-aware.\n\nWhat should we prioritize first?`,
        timestamp: new Date().toISOString(),
        suggested_chips: [
          'Refine tech stack',
          'Add strategic AI goals',
          'Confirm compliance standards',
          'Launch workspace',
        ],
      };
      setMessages([greeting]);
      setSuggestedChips(greeting.suggested_chips || []);
      setStep('ai_chat');
    } catch (err: any) {
      setFormError(err.message || 'Failed to create organization');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isTyping) return;

    const userMsg: OnboardingChatTurn = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText('');
    setIsTyping(true);

    try {
      const result = await api.sendOnboardingMessage({
        history: newHistory,
        user_name: fullName || authService.getUser()?.full_name || 'User',
        organization_draft: orgProfile,
      });
      setMessages([
        ...newHistory,
        {
          id: `msg_${Date.now()}_a`,
          role: 'assistant',
          content: result.response,
          timestamp: new Date().toISOString(),
          suggested_chips: result.suggestedChips,
        },
      ]);
      setSuggestedChips(result.suggestedChips || []);
      setCompleteness(result.completeness);
      if (result.updatedProfile) {
        setOrgProfile((prev) => ({ ...prev, ...result.updatedProfile }));
      }
    } catch (err: any) {
      setMessages([
        ...newHistory,
        {
          id: `msg_${Date.now()}_a`,
          role: 'assistant',
          content: 'I could not reach the onboarding agent. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFinalizeOnboarding = async () => {
    setIsBusy(true);
    try {
      const finalUser = await authService.completeOnboarding(orgProfile);
      // AI TOKEN USAGE (disabled)
      // await creditService.refresh().catch(() => null);
      onComplete(finalUser);
    } catch (err: any) {
      setFormError(err.message || 'Failed to complete onboarding');
    } finally {
      setIsBusy(false);
    }
  };

  const body = (
    <div
      className={
        isModal
          ? 'w-full max-w-lg max-h-[85vh] overflow-y-auto bg-white rounded-xl shadow-2xl'
          : 'min-h-screen bg-[#F8FAFC] flex flex-col'
      }
    >
      {isModal ? (
        <header className="bg-white border-b border-[#E2E8F0] px-6 h-16 flex items-center justify-between sticky top-0 rounded-t-xl">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A] text-base">Clarity AI</span>
            <span className="bg-[#EFF6FF] text-[#2563EB] font-semibold text-[10px] px-1.5 py-0.5 rounded border border-[#BFDBFE]">
              Multi-tenant
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[#94A3B8] hover:text-[#334155] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>
      ) : (
        <header className="bg-white border-b border-[#E2E8F0] px-6 h-16 flex items-center">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A] text-base">Clarity AI</span>
            <span className="bg-[#EFF6FF] text-[#2563EB] font-semibold text-[10px] px-1.5 py-0.5 rounded border border-[#BFDBFE]">
              Multi-tenant
            </span>
          </div>
        </header>
      )}

      <main
        className={
          isModal
            ? 'flex-1 w-full mx-auto p-6'
            : 'flex-1 max-w-3xl w-full mx-auto p-6 flex flex-col justify-center'
        }
      >
        {formError && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs font-semibold">
            {formError}
          </div>
        )}

        {step === 'account' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${mode === 'signup' ? 'bg-[#2563EB] text-white' : 'bg-[#F1F5F9] text-[#64748B]'}`}
              >
                Sign up
              </button>
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${mode === 'signin' ? 'bg-[#2563EB] text-white' : 'bg-[#F1F5F9] text-[#64748B]'}`}
              >
                Sign in
              </button>
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </h1>
            <form onSubmit={handleAccountSubmit} className="space-y-3">
              {mode === 'signup' && (
                <>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Full name
                    <div className="mt-1 flex items-center gap-2 border border-[#E2E8F0] rounded-lg px-3">
                      <User className="w-4 h-4 text-[#94A3B8]" />
                      <input
                        className="w-full py-2.5 text-sm outline-none"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                  </label>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Role title
                    <div className="mt-1 flex items-center gap-2 border border-[#E2E8F0] rounded-lg px-3">
                      <Briefcase className="w-4 h-4 text-[#94A3B8]" />
                      <input
                        className="w-full py-2.5 text-sm outline-none"
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                      />
                    </div>
                  </label>
                </>
              )}
              <label className="block text-xs font-semibold text-[#334155]">
                Work email
                <div className="mt-1 flex items-center gap-2 border border-[#E2E8F0] rounded-lg px-3">
                  <Mail className="w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="email"
                    className="w-full py-2.5 text-sm outline-none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </label>
              <label className="block text-xs font-semibold text-[#334155]">
                Password
                <div className="mt-1 flex items-center gap-2 border border-[#E2E8F0] rounded-lg px-3">
                  <Lock className="w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="password"
                    className="w-full py-2.5 text-sm outline-none"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
              </label>
              <button
                type="submit"
                disabled={isBusy}
                className="w-full mt-2 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg disabled:bg-[#CBD5E1] cursor-pointer flex items-center justify-center gap-2"
              >
                {isBusy ? 'Please wait…' : mode === 'signup' ? 'Continue' : 'Sign in'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {step === 'org' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              Create your organization
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A]">Multi-tenant setup</h1>
            <p className="text-sm text-[#64748B]">
              If you have a company website, we will fetch details automatically. Otherwise enter the required fields.
            </p>
            <form onSubmit={handleCreateOrg} className="space-y-3">
              <label className="block text-xs font-semibold text-[#334155]">
                Organization name
                <div className="mt-1 flex items-center gap-2 border border-[#E2E8F0] rounded-lg px-3">
                  <Building2 className="w-4 h-4 text-[#94A3B8]" />
                  <input
                    className="w-full py-2.5 text-sm outline-none"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>
              </label>
              <label className="block text-xs font-semibold text-[#334155]">
                Website URL (optional)
                <div className="mt-1 flex items-center gap-2 border border-[#E2E8F0] rounded-lg px-3">
                  <Globe className="w-4 h-4 text-[#94A3B8]" />
                  <input
                    className="w-full py-2.5 text-sm outline-none"
                    placeholder="https://company.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                  />
                </div>
              </label>
              <button
                type="button"
                onClick={handleEnrich}
                disabled={isBusy || (!websiteUrl.trim() && !companyName.trim())}
                className="text-xs font-semibold text-[#2563EB] border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 rounded-lg cursor-pointer disabled:opacity-50"
              >
                {isBusy ? 'Fetching…' : 'Fetch company details'}
              </button>
              {missingFields.length > 0 && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">
                  Still needed: {missingFields.join(', ')}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-[#334155]">
                  Industry
                  <input
                    className="mt-1 w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm outline-none"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  />
                </label>
                <label className="block text-xs font-semibold text-[#334155]">
                  Company size
                  <input
                    className="mt-1 w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm outline-none"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-[#334155]">
                Primary cloud
                <input
                  className="mt-1 w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm outline-none"
                  value={primaryCloud}
                  onChange={(e) => setPrimaryCloud(e.target.value)}
                />
              </label>
              <label className="block text-xs font-semibold text-[#334155]">
                Summary
                <textarea
                  className="mt-1 w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm outline-none"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </label>
              <button
                type="submit"
                disabled={isBusy}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg disabled:bg-[#CBD5E1] cursor-pointer flex items-center justify-center gap-2"
              >
                Create organization
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {step === 'ai_chat' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[520px]">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
                <span className="font-semibold text-sm text-[#0F172A]">
                  Organization coach · {orgProfile.name || companyName}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#64748B]">
                Completeness {completeness}%
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`text-sm leading-relaxed max-w-[90%] rounded-lg px-3 py-2 ${
                    m.role === 'assistant'
                      ? 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B]'
                      : 'ml-auto bg-[#2563EB] text-white'
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {isTyping && (
                <div className="text-xs text-[#64748B] flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 animate-pulse" /> Thinking…
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            {suggestedChips.length > 0 && (
              <div className="px-5 pb-2 flex flex-wrap gap-2">
                {suggestedChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSendMessage(chip)}
                    className="text-[11px] px-2.5 py-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
            <div className="p-4 border-t border-[#E2E8F0] flex gap-2">
              <input
                className="flex-1 border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm outline-none"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                placeholder="Tell us more about your org…"
              />
              <button
                type="button"
                onClick={() => handleSendMessage()}
                className="px-3 py-2 rounded-lg bg-[#2563EB] text-white cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFinalizeOnboarding}
                disabled={isBusy}
                className="px-3 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  if (!isModal) return body;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {body}
    </div>
  );
};
