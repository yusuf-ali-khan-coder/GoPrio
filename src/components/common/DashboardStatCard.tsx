import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface DashboardStatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  subtitle?: string;
  accent?: 'blue' | 'violet' | 'red' | 'orange' | 'emerald' | 'amber';
  onClick?: () => void;
}

const ACCENT_MAP: Record<NonNullable<DashboardStatCardProps['accent']>, string> = {
  blue: 'bg-[#242424] text-[#FFFFFF] ring-[#333333]',
  violet: 'bg-[#242424] text-[#FFFFFF] ring-[#333333]',
  red: 'bg-[#242424] text-[#FFFFFF] ring-[#4A4A4A]',
  orange: 'bg-[#242424] text-[#E5E5E5] ring-[#404040]',
  emerald: 'bg-[#242424] text-[#D4D4D4] ring-[#333333]',
  amber: 'bg-[#242424] text-[#E5E5E5] ring-[#333333]',
};

export const DashboardStatCard: React.FC<DashboardStatCardProps> = ({
  title,
  value,
  icon: Icon,
  subtitle,
  accent = 'blue',
  onClick,
}) => {
  const interactive = Boolean(onClick);
  const Wrapper = interactive ? 'button' : 'div';

  return (
    <Wrapper
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`gp-card w-full p-5 text-left transition-all duration-200 ${
        interactive ? 'cursor-pointer hover:border-[#333333] hover:shadow-card-hover' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-[#B3B3B3]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-neutral-900 dark:text-white">
            {value}
          </p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${ACCENT_MAP[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle && (
        <p className="mt-2.5 text-xs text-neutral-500 dark:text-[#B3B3B3] truncate">{subtitle}</p>
      )}
    </Wrapper>
  );
};
