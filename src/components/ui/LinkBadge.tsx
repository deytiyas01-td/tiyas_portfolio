import { ExternalLink, Link2Off } from 'lucide-react';
import { PORTFOLIO_LINKS } from '../../config/portfolioLinks';

interface LinkBadgeProps {
  linkKey: string;
  labelOverride?: string;
  accent?: string;
  compact?: boolean;
}

/**
 * Renders an external link from the central `portfolioLinks.ts` config.
 * Never invents missing URLs: when `url` is null, clearly indicates owner configuration needed.
 */
export function LinkBadge({ linkKey, labelOverride, accent = '#00f0ff', compact = false }: LinkBadgeProps) {
  const entry = PORTFOLIO_LINKS[linkKey];
  if (!entry) return null;
  const label = labelOverride ?? entry.label;

  if (entry.url) {
    return (
      <a
        href={entry.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 border font-mono-tech uppercase tracking-wider transition-all hover:scale-[1.02] ${
          compact ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-2 text-xs'
        }`}
        style={{
          borderColor: `${accent}88`,
          backgroundColor: `${accent}18`,
          color: accent,
        }}
      >
        <span>{label}</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
      </a>
    );
  }

  return (
    <span
      title={`Owner setup required in src/config/portfolioLinks.ts → ${linkKey}: ${entry.placeholderHint}`}
      className={`inline-flex items-center gap-1.5 border border-slate-600/70 bg-slate-900/70 text-slate-400 font-mono-tech uppercase tracking-wider cursor-help ${
        compact ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-2 text-xs'
      }`}
    >
      <Link2Off className="w-3 h-3 shrink-0 text-amber-400/80" />
      <span>{label}</span>
      <span className="text-[9px] text-amber-300/80">[URL PENDING]</span>
    </span>
  );
}
