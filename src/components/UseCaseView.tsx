import React, { useState } from 'react';
import { 
  FileText, 
  Cpu, 
  Users, 
  Layers, 
  Shield, 
  CheckCircle2, 
  RefreshCw, 
  Copy, 
  Check, 
  Maximize2, 
  X, 
  Download, 
  Server, 
  Database, 
  Globe, 
  Lock, 
  Activity,
  Network,
  Eye,
  Code
} from 'lucide-react';
import { UseCaseDocument } from '../types/index.js';
import techArchDiagramImage from '../assets/images/tech_arch_diagram_1786968533694.jpg';

interface UseCaseViewProps {
  useCase: UseCaseDocument | undefined;
  onRegenerate?: () => void;
  isLoading?: boolean;
}

function ensureArray<T>(val: any): T[] {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val) as T[];
  return [];
}

export const UseCaseView: React.FC<UseCaseViewProps> = ({ useCase, onRegenerate, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const [archTab, setArchTab] = useState<'diagram' | 'layers' | 'mermaid'>('diagram');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  if (!useCase) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center bg-white rounded-xl border border-[#E2E8F0] space-y-3">
        <FileText className="w-10 h-10 text-[#2563EB] mx-auto" />
        <h3 className="text-base font-bold text-[#0F172A]">Use Case Blueprint Pending</h3>
        <p className="text-xs text-[#64748B]">Complete discovery session to generate this artifact.</p>
      </div>
    );
  }

  const handleCopyMarkdown = () => {
    const personasList = ensureArray(useCase.personas);
    const text = `
# Solution Blueprint
## Problem Nutshell
${useCase.executive_summary?.problem_nutshell || ''}

## Proposed Solution
${useCase.proposed_solution || ''}

## Target User Personas
${personasList.map((p: any) => `### ${p.title} (${p.role})\n- Description: ${p.description}\n- Goals: ${ensureArray(p.key_goals).join(', ')}`).join('\n\n')}

## Workflows
### Current State:
${useCase.workflows?.current_state || ''}

### Future AI To-Be State:
${useCase.workflows?.future_state || ''}

## Technical Architecture
- Frontend: ${useCase.architecture?.frontend || 'React 18 SPA'}
- Backend: ${useCase.architecture?.backend || 'Express API Gateway'}
- AI Layer: ${useCase.architecture?.ai_layer || 'Google Gemini 3.7 Flash'}
- Database: ${useCase.architecture?.database || 'Structured Store & Vector Cache'}
- Security: ${useCase.security_compliance?.authentication || 'OAuth 2.0 / SAML'}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const defaultMermaid = `flowchart TD
    subgraph ClientLayer ["1. Presentation Layer"]
      User[Enterprise Operator] --> UI[UseCase Studio Web App (React 18)]
    end

    subgraph GatewayLayer ["2. API & Security Gateway"]
      UI -->|HTTPS / TLS 1.3| API[Express Secure Backend Proxy]
      API --> Auth[OAuth 2.0 & RBAC Guard]
    end

    subgraph AgentLayer ["3. AI Orchestration Core"]
      API --> Agent[Multi-Agent Discovery Engine]
      Agent --> RAG[Context Builder & Vector Retriever]
    end

    subgraph ModelLayer ["4. Foundation AI Models"]
      Agent -->|Secure Server-Side| Gemini[Google Gemini 3.7 Flash API]
      Gemini --> Output[Structured JSON Validator]
    end

    subgraph DataLayer ["5. Enterprise State & Storage"]
      API --> DB[(Structured Project Store)]
      RAG --> Knowledge[(Knowledge Base / Documents)]
      API --> Audit[(Security Audit Logs)]
    end`;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Actions */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-[#BFDBFE] uppercase">
              Artifact #1
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
              {useCase.executive_summary?.problem_nutshell ? `Blueprint: ${useCase.executive_summary.problem_nutshell.slice(0, 60)}...` : 'Use Case Solution Blueprint'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Comprehensive functional specifications, persona mapping, workflow transformation, and technical solution architecture.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#1E293B] border border-[#E2E8F0] text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#16865C]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Spec'}</span>
          </button>

          {onRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Regenerate Spec</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Layout: Main Details & Personas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Business Problem, Objectives, Workflows, Technical Architecture */}
        <div className="lg:col-span-2 space-y-8">
          {/* Executive Problem & Objectives */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <FileText className="w-4 h-4 text-[#2563EB]" />
              <span>Executive Summary & Strategic Opportunity</span>
            </h2>

            <div className="p-4 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] text-xs leading-relaxed text-[#1E293B]">
              {useCase.proposed_solution}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider block">Key Success Metrics</span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ensureArray(useCase.success_metrics).map((obj: any, i) => (
                  <li key={i} className="flex items-start gap-2 bg-white p-3 rounded-lg border border-[#E2E8F0] text-xs text-[#1E293B]">
                    <CheckCircle2 className="w-4 h-4 text-[#16865C] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Workflow Transformation (As-Is vs To-Be) */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              <span>Workflow Transformation (Current State vs. Future AI State)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-[#FFF5F5] rounded-lg border border-[#FEB2B2] space-y-2">
                <span className="text-[11px] font-bold text-[#C9362B] uppercase tracking-wider block">
                  Current State Workflow
                </span>
                <p className="text-[#1E293B] leading-relaxed whitespace-pre-line">{useCase.workflows?.current_state}</p>
              </div>

              <div className="p-4 bg-[#E6F4ED] rounded-lg border border-[#16865C]/30 space-y-2">
                <span className="text-[11px] font-bold text-[#16865C] uppercase tracking-wider block">
                  Future AI-Augmented Workflow
                </span>
                <p className="text-[#1E293B] leading-relaxed whitespace-pre-line">{useCase.workflows?.future_state}</p>
              </div>
            </div>
          </section>

          {/* Technical Solution Architecture Flow (With Diagram Image) */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#2563EB]" />
                <span>Technical Solution Architecture Flow</span>
              </h2>

              {/* View Switcher Tabs */}
              <div className="flex items-center bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0] text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setArchTab('diagram')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all cursor-pointer ${
                    archTab === 'diagram'
                      ? 'bg-white text-[#2563EB] shadow-xs font-bold'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Architecture Diagram</span>
                </button>
                <button
                  type="button"
                  onClick={() => setArchTab('layers')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all cursor-pointer ${
                    archTab === 'layers'
                      ? 'bg-white text-[#2563EB] shadow-xs font-bold'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>Tier Breakdown</span>
                </button>
                <button
                  type="button"
                  onClick={() => setArchTab('mermaid')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all cursor-pointer ${
                    archTab === 'mermaid'
                      ? 'bg-white text-[#2563EB] shadow-xs font-bold'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Mermaid Code</span>
                </button>
              </div>
            </div>

            {/* Sub-View 1: Actual Architecture Diagram Image with Controls */}
            {archTab === 'diagram' && (
              <div className="space-y-4">
                <div className="relative group rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                  {/* Visual Image */}
                  <img
                    src={techArchDiagramImage}
                    alt="Enterprise Technical Solution Architecture Diagram"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-cover max-h-[460px] cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.01]"
                    onClick={() => setIsLightboxOpen(true)}
                  />

                  {/* Overlay Toolbar */}
                  <div className="absolute top-3 right-3 flex items-center gap-2 bg-[#0F172A]/80 backdrop-blur-xs p-1.5 rounded-lg border border-white/20 text-white text-xs">
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded font-medium transition-colors cursor-pointer"
                      title="Expand full screen"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Full View</span>
                    </button>
                  </div>

                  {/* Architecture Diagram Caption / Badges */}
                  <div className="p-3.5 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#16865C]"></span>
                      <span className="font-semibold text-[#0F172A]">Enterprise Multi-Tier Solution Topology</span>
                      <span className="text-[#64748B] text-[11px]">• Microservices, Secure LLM Ingress & Vector Store</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#EFF6FF] text-[#2563EB] font-semibold rounded text-[10px] border border-[#BFDBFE]">
                        TLS 1.3 / gRPC
                      </span>
                      <span className="px-2 py-0.5 bg-[#E6F4ED] text-[#16865C] font-semibold rounded text-[10px] border border-[#16865C]/30">
                        Gemini 3.7 Flash Engine
                      </span>
                    </div>
                  </div>
                </div>

                {/* Architecture Highlights Footnote */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#2563EB]" /> Client Ingress
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      SPA React frontend with responsive tokenized design and zero client-side secrets.
                    </p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#16865C]" /> Security Proxy
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      Hardened API gateway isolating Google Gemini credentials and managing RBAC rules.
                    </p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-[#2563EB]" /> Enterprise State
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      Normalized storage schemas with audit trails and vector caching for high-speed retrieval.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-View 2: Structured Tier Breakdown */}
            {archTab === 'layers' && (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Globe className="w-4 h-4 text-[#2563EB]" /> 1. Presentation & Client UI Layer
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded text-[10px] font-mono border border-[#E2E8F0] text-[#64748B]">
                      Port 3000 / Web
                    </span>
                  </div>
                  <p className="text-[#1E293B] text-[11px] leading-relaxed">
                    {useCase.architecture?.frontend || 'Modern React 18 SPA with Tailwind CSS, lucide-react iconography, and Motion layout transitions. Strict responsive design from 390px mobile to 1920px widescreen.'}
                  </p>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Server className="w-4 h-4 text-[#16865C]" /> 2. API Gateway & Security Proxy
                    </span>
                    <span className="bg-[#E6F4ED] text-[#16865C] px-2 py-0.5 rounded text-[10px] font-semibold border border-[#16865C]/30">
                      Express / Node.js
                    </span>
                  </div>
                  <p className="text-[#1E293B] text-[11px] leading-relaxed">
                    {useCase.architecture?.backend || 'Express-based API proxy handling CORS, request throttling, session tokens, and strict server-side key isolation for all upstream AI inference.'}
                  </p>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Cpu className="w-4 h-4 text-[#2563EB]" /> 3. AI Agent Core & Foundation Models
                    </span>
                    <span className="bg-[#EFF6FF] text-[#2563EB] px-2 py-0.5 rounded text-[10px] font-semibold border border-[#BFDBFE]">
                      Google Gemini 3.7 Flash
                    </span>
                  </div>
                  <p className="text-[#1E293B] text-[11px] leading-relaxed">
                    {useCase.architecture?.ai_layer || 'Google Gen AI SDK integration with multi-step discovery reasoning, structured JSON schemas, grounded validation, and automated token cost estimation.'}
                  </p>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Database className="w-4 h-4 text-[#2563EB]" /> 4. Enterprise Persistence & Data Layer
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded text-[10px] font-mono border border-[#E2E8F0] text-[#64748B]">
                      JSON / Vector / Cloud SQL
                    </span>
                  </div>
                  <p className="text-[#1E293B] text-[11px] leading-relaxed">
                    {useCase.architecture?.database || 'Normalized project entity stores, prompt artifact caches, rate card persistence, and transactional audit trails.'}
                  </p>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Activity className="w-4 h-4 text-[#64748B]" /> 5. Observability & Telemetry
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded text-[10px] font-mono border border-[#E2E8F0] text-[#64748B]">
                      Logs / Metrics
                    </span>
                  </div>
                  <p className="text-[#1E293B] text-[11px] leading-relaxed">
                    {useCase.architecture?.observability || 'Latency benchmarks, token usage telemetry, error tracking, and SLA uptime monitoring.'}
                  </p>
                </div>
              </div>
            )}

            {/* Sub-View 3: Mermaid Specification */}
            {archTab === 'mermaid' && (
              <div className="space-y-2">
                <div className="bg-[#0F172A] text-[#F8FAFC] font-mono text-xs p-4 rounded-lg overflow-x-auto leading-relaxed border border-[#1E293B]">
                  <div className="flex items-center justify-between text-[10px] text-[#94A3B8] mb-2 uppercase tracking-wider font-sans border-b border-[#1E293B] pb-1.5">
                    <span>Mermaid Sequence & Flowchart Markup</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(useCase.architecture?.mermaid_diagram || defaultMermaid);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="text-[#2563EB] hover:text-[#1D4ED8] font-semibold cursor-pointer"
                    >
                      {copied ? 'Copied!' : 'Copy Code'}
                    </button>
                  </div>
                  <pre className="text-[#EFF6FF]">{useCase.architecture?.mermaid_diagram || defaultMermaid}</pre>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right 1 Col: Personas, AI Capabilities, Security */}
        <div className="space-y-6">
          {/* Target Personas */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <Users className="w-4 h-4 text-[#2563EB]" />
              <span>Target Personas</span>
            </h2>

            <div className="space-y-3">
              {ensureArray(useCase.personas).map((persona: any, i) => (
                <div key={i} className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">{persona.title}</span>
                    <span className="bg-white border border-[#E2E8F0] px-2 py-0.5 rounded text-[10px] text-[#64748B]">
                      {persona.role}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">{persona.description}</p>
                  <div>
                    <span className="text-[10px] font-semibold text-[#16865C] block">Key Goals:</span>
                    <ul className="list-disc list-inside text-[#1E293B] text-[11px] space-y-0.5">
                      {ensureArray(persona.key_goals).map((g: any, idx) => (
                        <li key={idx}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* AI Capabilities */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <Cpu className="w-4 h-4 text-[#2563EB]" />
              <span>Classified AI Capabilities</span>
            </h2>

            <div className="space-y-2">
              {ensureArray(useCase.ai_capabilities).map((cap: any, i) => (
                <div key={i} className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A] capitalize">{cap.type}</span>
                    <span className="bg-[#EFF6FF] text-[#2563EB] font-bold text-[10px] px-1.5 py-0.5 rounded border border-[#BFDBFE]">
                      {cap.modelType}
                    </span>
                  </div>
                  <p className="text-[#1E293B] text-[11px]">{cap.purpose}</p>
                  <p className="text-[#16865C] text-[10px] font-medium">Value: {cap.valueAdd}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Security & Governance */}
          <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
              <Shield className="w-4 h-4 text-[#16865C]" />
              <span>Security & Compliance Guardrails</span>
            </h2>

            <div className="space-y-2 text-xs text-[#1E293B]">
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                <span className="font-semibold block text-[#0F172A]">Authentication:</span>
                <span>{useCase.security_compliance?.authentication}</span>
              </div>
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                <span className="font-semibold block text-[#0F172A]">Encryption:</span>
                <span>{useCase.security_compliance?.encryption}</span>
              </div>
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                <span className="font-semibold block text-[#0F172A]">RBAC / Authorization:</span>
                <span>{useCase.security_compliance?.authorization_rbac || 'Enterprise role-based access control with granular permission mapping.'}</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Architecture Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8">
          <div className="relative max-w-6xl w-full bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Lightbox Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-bold text-[#0F172A] text-base">
                  Technical Solution Architecture Flow — Detailed Diagram
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#E2E8F0] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lightbox Image Container */}
            <div className="p-6 overflow-auto flex-1 flex items-center justify-center bg-[#F8FAFC]">
              <img
                src={techArchDiagramImage}
                alt="Full Resolution Solution Architecture Diagram"
                referrerPolicy="no-referrer"
                className="max-w-full h-auto rounded-xl border border-[#E2E8F0] shadow-sm"
              />
            </div>

            {/* Lightbox Footer Actions */}
            <div className="px-6 py-3 border-t border-[#E2E8F0] bg-white flex items-center justify-between text-xs text-[#64748B]">
              <span>Zayo Enterprise AI Architecture • Multi-Tier Secure Topology</span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="px-4 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

