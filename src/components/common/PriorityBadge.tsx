import React from 'react';
import type { PriorityLabel } from '../../types';
import { formatScore, getPriorityStyles } from '../../utils/priority';

interface PriorityBadgeProps {
  label: PriorityLabel | null;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ label, size = 'sm' }) => {
  const styles = getPriorityStyles(label);
  const text = label ?? 'Pending';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${styles.badge} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {text}
    </span>
  );
};

interface PriorityScoreProps {
  score: number | null | undefined;
  label: PriorityLabel | null;
  size?: 'sm' | 'md' | 'lg';
}

export const PriorityScore: React.FC<PriorityScoreProps> = ({ score, label, size = 'md' }) => {
  const styles = getPriorityStyles(label);
  const value = formatScore(score);

  if (size === 'lg') {
    return (
      <div className="flex items-baseline gap-1.5">
        <span className={`text-4xl font-bold tracking-tight ${styles.text}`}>{value}</span>
        <span className="text-sm font-medium text-neutral-500 dark:text-[#B3B3B3]">/ 100</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-semibold tabular-nums ${styles.badge} ${
        size === 'sm' ? 'text-[11px]' : 'text-xs'
      }`}
      title="Priority score out of 100"
    >
      <span>{value}</span>
      <span className="text-[10px] opacity-65">/100</span>
    </div>
  );
};
