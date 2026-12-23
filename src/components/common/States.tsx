import React from 'react';
import { AlertCircle, Inbox, Info, RefreshCw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/70 text-center dark:border-[#333333] dark:bg-white/[0.015] ${
        compact ? 'px-5 py-8' : 'px-6 py-14'
      }`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-200/70 text-neutral-500 dark:bg-[#242424] dark:text-[#B3B3B3]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-neutral-900 dark:text-[#FFFFFF]">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-[#B3B3B3]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="gp-btn-secondary mt-4 text-xs">
          {actionLabel}
        </button>
      )}
    </div>
  );
};

interface LoadingSkeletonProps {
  rows?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ rows = 4, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`} aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-16 w-full animate-pulse rounded-2xl border border-neutral-200/70 bg-neutral-200/50 dark:border-[#333333] dark:bg-[#242424]"
        />
      ))}
    </div>
  );
};

interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  title = 'Unable to load data',
  message,
  onRetry,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#333333] bg-[#242424] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FFFFFF] dark:text-[#E5E5E5]" />
        <div>
          <p className="text-sm font-semibold text-[#FFFFFF] dark:text-[#E5E5E5]">{title}</p>
          <p className="mt-0.5 text-xs text-[#FFFFFF] dark:text-[#E5E5E5]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#333333] bg-[#242424] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#242424] dark:text-[#E5E5E5]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
};

interface InfoBannerProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const InfoBanner: React.FC<InfoBannerProps> = ({ title, description, action }) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#333333] bg-[#242424] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#FFFFFF] dark:text-[#E5E5E5]" />
        <div>
          <p className="text-xs font-semibold text-[#FFFFFF] dark:text-[#E5E5E5]">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#FFFFFF] dark:text-[#E5E5E5]">
            {description}
          </p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
