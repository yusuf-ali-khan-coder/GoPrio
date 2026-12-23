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
  colorClass = 'bg-[#FFFFFF]',
  description,
}) => {
  const hasScore = typeof score === 'number' && !Number.isNaN(score);
  const pct = hasScore ? clampScore(score) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-medium text-neutral-700 dark:text-[#E5E5E5] truncate">{label}</span>
          {weight && (
            <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 dark:bg-[#242424] dark:text-[#B3B3B3]">
              {weight}
            </span>
          )}
        </div>
        <span className="text-xs font-semibold tabular-nums text-neutral-900 dark:text-[#FFFFFF]">
          {hasScore ? `${formatScore(score)}/100` : '—'}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-[#242424]">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {description && (
        <p className="text-[11px] text-neutral-500 dark:text-[#B3B3B3]">{description}</p>
      )}
    </div>
  );
};
