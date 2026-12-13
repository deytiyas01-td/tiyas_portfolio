import { Component, ReactNode } from 'react';
import { MonitorOff, Lock, Download } from 'lucide-react';
import { LAB_SCREENS } from '../../data/portfolioData';
import { CV_DOWNLOADS } from '../../config/portfolioLinks';
import { ScreenId } from '../../types/lab';

interface WebGLFallbackProps {
  onSelectScreen: (id: ScreenId) => void;
  onOpenAdmin: () => void;
  exploredScreens: Set<ScreenId>;
}

/**
 * Accessible Non-WebGL / Non-Gaming fallback so the complete portfolio remains
 * usable on devices or browsers where WebGL or pointer-lock is unavailable.
 */
export function WebGLFallback({
  onSelectScreen,
  onOpenAdmin,
  exploredScreens,
}: WebGLFallbackProps) {
  return (
    <div className="min-h-screen w-full bg-[#020611] text-slate-100 overflow-y-auto p-6 sm:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/30 pb-5">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.22em] text-cyan-300 flex items-center gap-2">
              <MonitorOff className="w-4 h-4" />
              ACCESSIBLE 2D MODE
            </p>
            <h1 className="font-display text-3xl font-black tracking-[0.2em] text-white text-glow-cyan mt-1">
              TIYAS LAB
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={CV_DOWNLOADS.pdfPath}
              download={CV_DOWNLOADS.pdfFilename}
              className="px-3.5 py-2 border border-cyan-400/60 bg-cyan-500/15 text-cyan-100 font-mono-tech text-xs uppercase flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              CV PDF
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-3.5 py-2 border border-amber-400/60 bg-amber-500/15 text-amber-200 font-mono-tech text-xs uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Admin
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LAB_SCREENS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectScreen(s.id)}
              className="p-5 text-left border bg-slate-950/80 hover:bg-slate-900 transition-all cursor-pointer space-y-2"
              style={{ borderColor: `${s.accent}66` }}
            >
              <p className="font-mono-tech text-[10px] tracking-[0.2em]" style={{ color: s.accent }}>
                SCREEN {s.number} {exploredScreens.has(s.id) ? '· EXPLORED' : ''}
              </p>
              <h2 className="font-display text-base font-bold text-white">{s.title}</h2>
              <p className="text-xs text-slate-400">{s.tagline}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface BoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully show accessible 2D fallback instead of blank crash screen
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
