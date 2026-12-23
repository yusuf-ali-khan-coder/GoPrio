import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CheckSquare, User } from 'lucide-react';
import { useEmails } from '../context/EmailsContext';
import { PriorityBadge, PriorityScore } from '../components/common/PriorityBadge';
import { EmptyState, ErrorBanner, InfoBanner, LoadingSkeleton } from '../components/common/States';
import { sortEmailsByPriority } from '../utils/priority';

export const ActionRequiredPage: React.FC = () => {
  const { emails, loading, error, refreshEmails } = useEmails();

  const items = useMemo(() => {
    return sortEmailsByPriority(emails.filter((e) => Boolean(e.analysis?.actionRequired)));
  }, [emails]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Action Required
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Emails flagged as requiring your attention or follow-up.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {items.length} action item{items.length === 1 ? '' : 's'}
        </span>
      </div>

      <InfoBanner
        title="Backend Task Pending: Review & Completion Persistence"
        description="Marking action items as reviewed or completed is not yet persisted because no dedicated review/completion status column or update API is confirmed in the existing n8n/Supabase backend."
      />

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No action-required emails"
          description="When Gemini identifies emails requiring user action, they will appear here with recommended next steps."
          actionLabel="Refresh"
          onAction={refreshEmails}
        />
      ) : (
        <div className="space-y-3">
          {items.map((email) => {
            const a = email.analysis!;
            return (
              <div key={email.id} className="gp-card-interactive p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge label={a.priorityLabel} />
                      <PriorityScore score={a.priorityScore} label={a.priorityLabel} size="sm" />
                      {a.deadline && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-500 dark:text-blue-300">
                          <CalendarClock className="h-3 w-3" />
                          {a.deadline}
                        </span>
                      )}
                      {a.suggestedOwner && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                          <User className="h-3 w-3" />
                          {a.suggestedOwner}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/app/emails/${email.id}`}
                      className="block text-base font-semibold text-slate-900 transition-colors hover:text-blue-500 dark:text-white dark:hover:text-blue-400"
                    >
                      {email.subject}
                    </Link>

                    {a.recommendedAction && (
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Recommended action:
                        </span>{' '}
                        {a.recommendedAction}
                      </p>
                    )}

                    {a.requestedActions.length > 0 && (
                      <ul className="list-disc space-y-0.5 pl-4 text-xs text-slate-500 dark:text-slate-400">
                        {a.requestedActions.map((req) => (
                          <li key={req}>{req}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <Link
                    to={`/app/emails/${email.id}`}
                    className="gp-btn-secondary shrink-0 self-start text-xs"
                  >
                    View details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
