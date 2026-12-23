import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Eye,
  Loader2,
  RotateCcw,
  User,
} from 'lucide-react';
import { useEmails } from '../context/EmailsContext';
import { useToast } from '../context/ToastContext';
import { PriorityBadge, PriorityScore } from '../components/common/PriorityBadge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';
import { sortEmailsByPriority } from '../utils/priority';
import type { EmailReviewStatus } from '../services/emails';

type StatusFilter = 'pending_review' | 'reviewed' | 'completed' | 'all';

function normalizeStatus(raw: string | null | undefined): EmailReviewStatus {
  if (raw === 'reviewed') return 'reviewed';
  if (raw === 'completed') return 'completed';
  return 'pending_review';
}

export const ActionRequiredPage: React.FC = () => {
  const { emails, loading, error, refreshEmails, setEmailStatus } = useEmails();
  const { addToast } = useToast();
  const [filter, setFilter] = useState<StatusFilter>('pending_review');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const actionEmails = useMemo(() => {
    return sortEmailsByPriority(emails.filter((e) => Boolean(e.analysis?.actionRequired)));
  }, [emails]);

  const counts = useMemo(() => {
    let pending_review = 0;
    let reviewed = 0;
    let completed = 0;
    for (const e of actionEmails) {
      const s = normalizeStatus(e.status);
      if (s === 'completed') completed += 1;
      else if (s === 'reviewed') reviewed += 1;
      else pending_review += 1;
    }
    return { pending_review, reviewed, completed, all: actionEmails.length };
  }, [actionEmails]);

  const items = useMemo(() => {
    if (filter === 'all') return actionEmails;
    return actionEmails.filter((e) => normalizeStatus(e.status) === filter);
  }, [actionEmails, filter]);

  const handleStatusChange = async (emailId: string, nextStatus: EmailReviewStatus) => {
    setUpdatingId(emailId);
    const res = await setEmailStatus(emailId, nextStatus);
    setUpdatingId(null);

    if (!res.ok) {
      addToast({
        title: 'Could not update status',
        description: res.error || 'Ensure the authenticated UPDATE policy is enabled on public.emails.',
        variant: 'error',
      });
      return;
    }

    const labels: Record<EmailReviewStatus, string> = {
      pending_review: 'Moved back to Pending Review',
      reviewed: 'Marked as Reviewed',
      completed: 'Marked as Completed',
    };
    addToast({ title: labels[nextStatus], variant: 'success' });
  };

  const tabs: Array<{ key: StatusFilter; label: string; count: number }> = [
    { key: 'pending_review', label: 'Pending', count: counts.pending_review },
    { key: 'reviewed', label: 'Reviewed', count: counts.reviewed },
    { key: 'completed', label: 'Completed', count: counts.completed },
    { key: 'all', label: 'All', count: counts.all },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Action Required
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Emails flagged as requiring your attention or follow-up. Changes persist to Supabase.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {counts.pending_review} pending · {counts.reviewed} reviewed · {counts.completed} completed
        </span>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'border-violet-500/50 bg-violet-500/15 text-violet-600 dark:text-violet-200'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-surface-card dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                  active
                    ? 'bg-violet-500/25 text-violet-700 dark:text-violet-100'
                    : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={
            actionEmails.length === 0
              ? 'No action-required emails'
              : `No ${filter === 'pending_review' ? 'pending' : filter} action items`
          }
          description={
            actionEmails.length === 0
              ? 'When Gemini identifies emails requiring user action, they will appear here with recommended next steps.'
              : 'Switch tabs above to view items in other statuses.'
          }
          actionLabel={actionEmails.length === 0 ? 'Refresh' : 'Show All'}
          onAction={actionEmails.length === 0 ? refreshEmails : () => setFilter('all')}
        />
      ) : (
        <div className="space-y-3">
          {items.map((email) => {
            const a = email.analysis!;
            const status = normalizeStatus(email.status);
            const busy = updatingId === email.id;

            return (
              <div
                key={email.id}
                className={`gp-card-interactive p-5 ${status === 'completed' ? 'opacity-75' : ''}`}
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge label={a.priorityLabel} />
                      <PriorityScore score={a.priorityScore} label={a.priorityLabel} size="sm" />
                      {status === 'reviewed' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-500 dark:text-blue-300">
                          <Eye className="h-3 w-3" />
                          Reviewed
                        </span>
                      )}
                      {status === 'completed' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Completed
                        </span>
                      )}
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
                      className={`block text-base font-semibold text-slate-900 transition-colors hover:text-blue-500 dark:text-white dark:hover:text-blue-400 ${
                        status === 'completed' ? 'line-through decoration-slate-500/50' : ''
                      }`}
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

                  <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                    {status !== 'reviewed' && status !== 'completed' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(email.id, 'reviewed')}
                        className="gp-btn-secondary py-2 text-xs"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
                        Mark Reviewed
                      </button>
                    )}
                    {status !== 'completed' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(email.id, 'completed')}
                        className="gp-btn-primary py-2 text-xs"
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        Mark Completed
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(email.id, 'pending_review')}
                        className="gp-btn-secondary py-2 text-xs"
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                        Reopen
                      </button>
                    )}
                    <Link
                      to={`/app/emails/${email.id}`}
                      className="gp-btn-ghost py-2 text-xs"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
