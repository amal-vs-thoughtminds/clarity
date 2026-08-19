import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { ZoomIn, ZoomOut, RotateCcw, AlertTriangle } from 'lucide-react';

let initialized = false;
function ensureInitialized() {
  if (initialized) return;
  mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' });
  initialized = true;
}

let renderCount = 0;

interface MermaidDiagramProps {
  code: string;
}

export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ code }) => {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureInitialized();
    let cancelled = false;
    setError(null);
    setZoom(1);

    const id = `mermaid-diagram-${++renderCount}`;
    mermaid
      .render(id, code)
      .then(({ svg: rendered }) => {
        if (!cancelled) setSvg(rendered);
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setSvg(null);
          setError(err.message || 'Failed to render diagram');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [code]);

  if (error) {
    return (
      <div className="flex items-start gap-2 p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Could not render this diagram.</p>
          <p className="mt-1 text-rose-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="p-6 text-center text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
        Rendering diagram…
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.2).toFixed(1)))}
          className="p-1.5 rounded border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="text-[11px] font-mono text-[#64748B] w-10 text-center">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(1)))}
          className="p-1.5 rounded border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          className="p-1.5 rounded border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          title="Reset zoom"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
      <div
        ref={containerRef}
        className="overflow-auto bg-white border border-[#E2E8F0] rounded-lg p-4"
        style={{ maxHeight: 560 }}
      >
        <div
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', width: 'max-content' }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </div>
  );
};
