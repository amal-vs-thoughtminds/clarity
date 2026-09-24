import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, CheckCircle2, AlertCircle, Layers, User, Bot, Lock, Info } from 'lucide-react';
import Markdown from 'react-markdown';
import { Project, StructuredRequirement } from '../types/index.js';
import { formatShortTime } from '../utils/format.js';

interface DiscoveryWorkspaceProps {
  project: Project;
  onSendMessage: (message: string) => Promise<void>;
  onGenerateDeliverables: (type?: 'all' | 'usecase' | 'cost' | 'sales' | 'market' | 'report') => Promise<void>;
  onUpdateRequirement: (req: Partial<StructuredRequirement>) => Promise<void>;
  isLoading: boolean;
}

export const DiscoveryWorkspace: React.FC<DiscoveryWorkspaceProps> = ({
  project,
  onSendMessage,
  onGenerateDeliverables,
  onUpdateRequirement,
  isLoading,
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [activeReqTab, setActiveReqTab] = useState<'summary' | 'edit'>('summary');
  const [editableReq, setEditableReq] = useState<StructuredRequirement>(project.requirement_state);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get the most recent assistant message's suggested answer
  const latestAssistantMsg = [...(project.chat_history || [])]
    .reverse()
    .find((m) => m.role === 'assistant');

  // If the message was generated before the suggestedAnswer feature, parse questions or create a smart fallback
  let suggestedAnswer = latestAssistantMsg?.suggestedAnswer;
  if (!suggestedAnswer && latestAssistantMsg?.content) {
    const content = latestAssistantMsg.content;
    const isCompliance = /compliance|regulation|security|hipaa|gdpr/i.test(content);
    const isWorkflow = /workflow|process|integrate|system/i.test(content);
    const isObjective = /objective|goal|user|adoption/i.test(content);

    if (isCompliance) {
      suggestedAnswer = '1) Must adhere to HIPAA and FDA 21 CFR Part 11 regulations. 2) Requires SOC 2 Type II and encrypted data retention.';
    } else if (isWorkflow) {
      suggestedAnswer = '1) Core workflow is digital clinical trial entry and real-time validation. 2) Integrate via REST APIs with Clinical Trial Management Systems.';
    } else if (isObjective) {
      suggestedAnswer = '1) Main objective is eliminating manual transcription errors by 50%. 2) Targeting ~500 clinical researchers and data managers.';
    }
  }

  useEffect(() => {
    setEditableReq(project.requirement_state);
  }, [project.requirement_state]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [project.chat_history, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;
    const msg = inputMessage;
    setInputMessage('');
    await onSendMessage(msg);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && suggestedAnswer && !inputMessage.trim()) {
      e.preventDefault();
      setInputMessage(suggestedAnswer);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (inputMessage.trim() && !isLoading) {
        handleSend(e);
      }
    }
  };

  const handleSuggestionClick = async (question: string) => {
    if (isLoading) return;
    setInputMessage('');
    await onSendMessage(question);
  };

  const handleSaveRequirementEdits = async () => {
    await onUpdateRequirement(editableReq);
    setActiveReqTab('summary');
  };

  const req = project.requirement_state;

  // Evaluation of required details readiness
  const hasProblemStatement = Boolean(req.problem_statement && req.problem_statement.trim().length > 0);
  const isProgressSufficient = project.discovery_progress.ready_to_generate || project.discovery_progress.overall_completeness >= 40;
  const hasSufficientHistory = project.chat_history.length >= 2;
  const isArtifactGenerationAllowed = hasProblemStatement && (isProgressSufficient || hasSufficientHistory);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 h-[calc(100vh-65px)] flex flex-col md:flex-row gap-6 overflow-hidden">
      {/* Left Column: Interactive Discovery Chat */}
      <div className="flex-1 bg-white rounded-xl border border-[#E2E8F0] shadow-2xs flex flex-col h-full overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-bold border border-[#BFDBFE] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#0F172A]">AI Discovery Assistant</h2>
                {/* AI TOKEN USAGE (disabled): per-turn AI credit price badge
                <span className="bg-[#EFF6FF] text-[#2563EB] text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border border-[#BFDBFE]">
                  ~$0.0125 / turn
                </span>
                */}
              </div>
              <p className="text-[11px] text-[#64748B]">Guided requirements gathering & architecture discovery</p>
            </div>
          </div>

          <button
            onClick={() => onGenerateDeliverables('all')}
            disabled={!isArtifactGenerationAllowed || isLoading}
            title={
              !isArtifactGenerationAllowed
                ? 'Complete initial discovery conversation (40%+ progress) to unlock blueprint generation'
                : 'Generate full solution blueprint and deliverables'
            }
            className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed bg-[#2563EB] hover:bg-[#1D4ED8] text-white disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
          >
            {isArtifactGenerationAllowed ? <Sparkles className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>Generate Full Blueprint</span>
          </button>
        </div>

        {/* Chat Messages Stream */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#F8FAFC]/50">
          {(project.chat_history || []).map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-2xs ${
                    isUser
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm shadow-2xs ${
                    isUser
                      ? 'bg-[#0F172A] text-white rounded-tr-xs'
                      : 'bg-white text-[#1E293B] border border-[#E2E8F0] rounded-tl-xs space-y-3'
                  }`}
                >
                  {/* Message Content formatted with Markdown */}
                  <div className={`markdown-content ${isUser ? 'text-white' : 'text-[#1E293B]'}`}>
                    <Markdown>{msg.content}</Markdown>
                  </div>

                  {/* Clarifying questions / Suggested responses */}
                  {!isUser && Array.isArray(msg.questions) && msg.questions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-2">
                      <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block flex items-center gap-1">
                        <Info className="w-3 h-3 text-[#2563EB]" /> Suggested Quick Responses:
                      </span>
                      <div className="space-y-1.5">
                        {msg.questions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSuggestionClick(q)}
                            disabled={isLoading}
                            className="w-full text-left text-xs bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] border border-[#BFDBFE] rounded-lg p-2.5 transition-all cursor-pointer block font-medium shadow-2xs active:scale-[0.99] disabled:opacity-50"
                          >
                            • {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <span className={`text-[10px] block text-right mt-1 font-mono ${isUser ? 'text-white/70' : 'text-[#64748B]'}`}>
                    {formatShortTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 items-center text-xs text-[#1E293B] bg-white p-3.5 rounded-xl border border-[#E2E8F0] shadow-2xs w-fit">
              <span className="w-4 h-4 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
              <span className="font-medium">AI Assistant is analyzing requirement details...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3.5 border-t border-[#E2E8F0] bg-white flex flex-col gap-1.5">
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                suggestedAnswer
                  ? ` "${suggestedAnswer.slice(0, 120)}..." (Press Tab to insert)`
                  : 'Type your response or additional context... (Shift + Enter for new line)'
              }
              disabled={isLoading}
              className="flex-1 text-xs sm:text-sm text-[#1E293B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-4 py-2.5 min-h-[42px] max-h-[140px] resize-y focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all placeholder:text-[#94A3B8]"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white p-2.5 rounded-lg transition-colors cursor-pointer shrink-0 shadow-2xs h-[42px] flex items-center justify-center"
              title="Send message (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#64748B] px-1">
            <span>
              Press <kbd className="font-mono bg-[#E2E8F0] px-1 rounded text-[#1E293B] font-semibold">Enter</kbd> to send,{' '}
              <kbd className="font-mono bg-[#E2E8F0] px-1 rounded text-[#1E293B] font-semibold">Shift + Enter</kbd> for a new line
            </span>
            {suggestedAnswer && !inputMessage.trim() && (
              <span className="text-[#64748B] font-medium hidden sm:inline">
                Press <kbd className="font-mono bg-[#E2E8F0] text-[#0F172A] px-1 rounded font-bold">Tab ⇥</kbd> to auto-fill
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Right Column: Dynamic Requirement State Tracker & Blueprint Trigger */}
      <div className="w-full md:w-[460px] bg-white rounded-xl border border-[#E2E8F0] shadow-2xs flex flex-col h-full overflow-hidden">
        {/* State Panel Header */}
        <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#0F172A]">Extracted Requirements State</h3>
          </div>

          <div className="flex bg-[#E2E8F0] p-0.5 rounded-md text-xs font-semibold">
            <button
              onClick={() => setActiveReqTab('summary')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                activeReqTab === 'summary' ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B]'
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveReqTab('edit')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                activeReqTab === 'edit' ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B]'
              }`}
            >
              Edit State
            </button>
          </div>
        </div>

        {/* State Content */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {activeReqTab === 'summary' ? (
            <div className="space-y-3.5 text-xs">
              {/* Problem Statement */}
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Core Problem Statement</span>
                <p className="text-[#1E293B] font-medium leading-relaxed">
                  {req.problem_statement || 'Extracting from discovery discussion...'}
                </p>
              </div>

              {/* Business Value */}
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Target Business Objective</span>
                <p className="text-[#1E293B] leading-relaxed">
                  {req.business_objective || 'Pending value quantification...'}
                </p>
              </div>

              {/* Target Users */}
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1.5">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Target Personas</span>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(req.target_users) && req.target_users.length > 0 ? (
                    req.target_users.map((u, i) => (
                      <span key={i} className="bg-white border border-[#E2E8F0] text-[#1E293B] px-2 py-0.5 rounded text-[11px] font-medium">
                        {u}
                      </span>
                    ))
                  ) : (
                    <span className="text-[#94A3B8] italic">None identified yet</span>
                  )}
                </div>
              </div>

              {/* Pain Points */}
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1.5">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">Key Pain Points</span>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(req.pain_points) && req.pain_points.length > 0 ? (
                    req.pain_points.map((p, i) => (
                      <span key={i} className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] font-medium px-2 py-0.5 rounded text-[11px]">
                        {p}
                      </span>
                    ))
                  ) : (
                    <span className="text-[#94A3B8] italic">Identifying pain points...</span>
                  )}
                </div>
              </div>

              {/* Assumptions & Integrations */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                  <span className="text-[10px] font-bold text-[#16865C] uppercase tracking-wider block flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Assumptions
                  </span>
                  <ul className="space-y-1 text-[11px] text-[#1E293B]">
                    {Array.isArray(req.assumptions) && req.assumptions.length > 0 ? (
                      req.assumptions.map((a, i) => <li key={i}>• {a}</li>)
                    ) : (
                      <li className="text-[#94A3B8] italic">None logged</li>
                    )}
                  </ul>
                </div>

                <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] space-y-1">
                  <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider block flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Integrations
                  </span>
                  <ul className="space-y-1 text-[11px] text-[#1E293B]">
                    {Array.isArray(req.integrations) && req.integrations.length > 0 ? (
                      req.integrations.map((c, i) => <li key={i}>• {c}</li>)
                    ) : (
                      <li className="text-[#94A3B8] italic">Standard REST/Cloud APIs</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Problem Statement</label>
                <textarea
                  rows={3}
                  value={editableReq.problem_statement}
                  onChange={(e) => setEditableReq({ ...editableReq, problem_statement: e.target.value })}
                  className="w-full text-xs p-2 border border-[#E2E8F0] rounded bg-[#F8FAFC] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Business Objective</label>
                <textarea
                  rows={2}
                  value={editableReq.business_objective}
                  onChange={(e) => setEditableReq({ ...editableReq, business_objective: e.target.value })}
                  className="w-full text-xs p-2 border border-[#E2E8F0] rounded bg-[#F8FAFC] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Target Users (comma-separated)</label>
                <input
                  type="text"
                  value={editableReq.target_users ? editableReq.target_users.join(', ') : ''}
                  onChange={(e) =>
                    setEditableReq({
                      ...editableReq,
                      target_users: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full text-xs p-2 border border-[#E2E8F0] rounded bg-[#F8FAFC] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#64748B] uppercase mb-1">Pain Points (comma-separated)</label>
                <input
                  type="text"
                  value={editableReq.pain_points ? editableReq.pain_points.join(', ') : ''}
                  onChange={(e) =>
                    setEditableReq({
                      ...editableReq,
                      pain_points: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full text-xs p-2 border border-[#E2E8F0] rounded bg-[#F8FAFC] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                onClick={handleSaveRequirementEdits}
                className="w-full py-2 bg-[#0F172A] text-white font-semibold rounded text-xs hover:bg-[#1E293B] transition-colors"
              >
                Save Edits
              </button>
            </div>
          )}
        </div>

        {/* Generate Deliverables Trigger Footer */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
              <span>Discovery Readiness:</span>
              <span className={isArtifactGenerationAllowed ? 'text-[#16865C]' : 'text-[#B76E00]'}>
                {project.discovery_progress.overall_completeness}% Completeness
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isArtifactGenerationAllowed ? 'bg-[#16865C]' : 'bg-[#2563EB]'
                }`}
                style={{ width: `${Math.max(10, project.discovery_progress.overall_completeness)}%` }}
              />
            </div>
          </div>

          {/* Readiness Notice */}
          {!isArtifactGenerationAllowed ? (
            <div className="p-2.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg text-[11px] text-[#1E293B] flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-[#0F172A]">Artifact Generation Locked</span>
                <p className="text-[#64748B] leading-snug">
                  Please provide a core problem statement or answer at least one clarifying discovery question to enable artifact generation.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-2.5 bg-[#E6F4ED] border border-[#16865C]/30 rounded-lg text-[11px] text-[#16865C] flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#16865C] shrink-0" />
              <span>Required details available! Ready to generate full solution artifacts.</span>
            </div>
          )}

          <button
            onClick={() => onGenerateDeliverables('all')}
            disabled={!isArtifactGenerationAllowed || isLoading}
            className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white text-xs font-bold rounded-lg shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generating Solution Artifacts...</span>
              </>
            ) : (
              <>
                {isArtifactGenerationAllowed ? <Sparkles className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {/* AI TOKEN USAGE (disabled): button used to advertise its AI Credit price
                <span>Generate Solution Artifacts (~$0.0750 AI Credit)</span>
                */}
                <span>Generate Solution Artifacts</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
