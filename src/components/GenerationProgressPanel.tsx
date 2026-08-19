import React from 'react';
import { CheckCircle2, XCircle, Loader2, Sparkles } from 'lucide-react';

export interface GenerationTaskState {
  task: string;
  label: string;
  status: 'pending' | 'success' | 'failed';
  cost: number;
  inputTokens: number;
  outputTokens: number;
}

interface GenerationProgressPanelProps {
  tasks: GenerationTaskState[];
}

export const GenerationProgressPanel: React.FC<GenerationProgressPanelProps> = ({ tasks }) => {
  const totalCost = tasks.reduce((sum, t) => sum + (t.status === 'success' ? t.cost : 0), 0);
  const totalTokens = tasks.reduce(
    (sum, t) => sum + (t.status === 'success' ? t.inputTokens + t.outputTokens : 0),
    0,
  );
  const firstPendingIndex = tasks.findIndex((t) => t.status === 'pending');
  const allDone = firstPendingIndex === -1;

  return (
    <div className="fixed bottom-28 right-6 z-50 w-80 bg-white border border-[#E2E8F0] rounded-xl shadow-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#0F172A] text-white flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#60A5FA]" />
        <span className="text-sm font-semibold">
          {allDone ? 'Generation Complete' : 'Generating Solution Artifacts…'}
        </span>
      </div>
      <div className="p-3 space-y-1">
        {tasks.map((t, idx) => {
          const isActive = idx === firstPendingIndex;
          const tokenTotal = t.inputTokens + t.outputTokens;
          return (
            <div key={t.task} className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs">
              <div className="flex items-center gap-2 min-w-0">
                {t.status === 'success' && <CheckCircle2 className="w-4 h-4 text-[#16865C] shrink-0" />}
                {t.status === 'failed' && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                {t.status === 'pending' && isActive && (
                  <Loader2 className="w-4 h-4 text-[#2563EB] shrink-0 animate-spin" />
                )}
                {t.status === 'pending' && !isActive && (
                  <span className="w-4 h-4 shrink-0 rounded-full border border-[#E2E8F0]" />
                )}
                <span
                  className={`truncate ${
                    t.status === 'pending' && !isActive
                      ? 'text-[#94A3B8]'
                      : 'text-[#1E293B] font-medium'
                  }`}
                >
                  {t.label}
                </span>
              </div>
              {t.status === 'success' && (
                <div className="text-right shrink-0">
                  <div className="font-mono text-[#16865C] font-semibold">-${t.cost.toFixed(4)}</div>
                  <div className="text-[10px] text-[#94A3B8] font-mono">{tokenTotal.toLocaleString()} tok</div>
                </div>
              )}
              {t.status === 'failed' && (
                <span className="text-rose-500 font-semibold shrink-0">Failed</span>
              )}
            </div>
          );
        })}
      </div>
      <div className="px-4 py-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-xs">
        <span className="text-[#64748B]">Total so far</span>
        <div className="text-right">
          <span className="font-mono font-bold text-[#0F172A]">${totalCost.toFixed(4)}</span>
          <span className="ml-1.5 text-[10px] text-[#94A3B8] font-mono">({totalTokens.toLocaleString()} tok)</span>
        </div>
      </div>
    </div>
  );
};
