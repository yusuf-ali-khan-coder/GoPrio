import React from 'react';
import { Calendar, CheckCircle2, ChevronRight, Target } from 'lucide-react';
import type { EmailWithAnalysis } from '../../types';
import { formatRelativeTime } from '../../utils/priority';
import { PriorityBadge, PriorityScore } from './PriorityBadge';

interface EmailCardProps {
  email: EmailWithAnalysis;
  onClick: () => void;
  compact?: boolean;
}

export const EmailCard: React.FC<EmailCardProps> = ({ email, onClick, compact = false }) => {
  const analysis = email.analysis;

  return (
    <button
      type="button"
      onClick={onClick}
      className="gp-card-interactive group w-full p-4 text-left"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-neutral-900 dark:text-[#FFFFFF]">
              {email.senderName}
            </span>
            <span className="text-[11px] text-neutral-500 dark:text-[#B3B3B3] truncate max-w-[220px]">
              {email.senderEmail}
            </span>
            <span className="text-[11px] text-neutral-400">·</span>
            <span className="text-[11px] text-neutral-500 dark:text-[#B3B3B3]">
              {formatRelativeTime(email.receivedAt)}
            </span>
          </div>

          <h4 className="text-sm font-semibold text-neutral-900 transition-colors group-hover:text-[#FFFFFF] dark:text-white dark:group-hover:text-[#E5E5E5] line-clamp-1">
            {email.subject}
          </h4>

          {!compact && (
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-[#B3B3B3] line-clamp-2">
              {analysis?.summary || email.bodyText || 'No summary available yet.'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {analysis?.category && (
              <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-[#242424] dark:text-[#D4D4D4]">
                {analysis.category}
              </span>
            )}
            {analysis?.actionRequired && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#242424] px-2 py-0.5 text-[11px] font-medium text-[#FFFFFF] ring-1 ring-inset ring-[#333333] dark:text-[#E5E5E5]">
                <CheckCircle2 className="h-3 w-3" />
                Action Required
              </span>
            )}
            {analysis?.relevantToUserGoals && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#242424] px-2 py-0.5 text-[11px] font-medium text-[#FFFFFF] ring-1 ring-inset ring-[#333333] dark:text-[#E5E5E5]">
                <Target className="h-3 w-3" />
                Goal-Relevant
              </span>
            )}
            {analysis?.deadline && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#242424] px-2 py-0.5 text-[11px] font-medium text-[#FFFFFF] ring-1 ring-inset ring-[#333333] dark:text-[#E5E5E5]">
                <Calendar className="h-3 w-3" />
                {analysis.deadline}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
          <PriorityBadge label={analysis?.priorityLabel ?? null} />
          <PriorityScore score={analysis?.priorityScore} label={analysis?.priorityLabel ?? null} size="sm" />
          <ChevronRight className="hidden h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#E5E5E5] sm:block" />
        </div>
      </div>
    </button>
  );
};
