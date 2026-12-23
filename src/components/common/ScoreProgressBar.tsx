import React from 'react';
import { clampScore, formatScore } from '../../utils/priority';

interface ScoreProgressBarProps {
  label: string;
  score: number | null | undefined;
  weight?: string;
  colorClass?: string;
  description?: string;
}

export const ScoreProgressBar: React.FC<ScoreProgressBarProps> = ({
  label,
  score,
  weight,
  colorClass = 'bg-gradient-to-r from-blue-500 to-violet-500',
  description,
}) => {
  const hasScore = typeof score === 'number' && !Number.isNaN(score);
  const pct = hasScore ? clampScore(score) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{label}</span>
          {weight && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
              {weight}
            </span>
          )}
        </div>
        <span className="text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
          {hasScore ? `${formatScore(score)}/100` : '—'}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.06]">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {description && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{description}</p>
      )}
    </div>
  );
};
