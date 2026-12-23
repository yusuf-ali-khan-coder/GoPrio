import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, Link2, MessageSquareWarning } from 'lucide-react';
import { useEmails } from '../context/EmailsContext';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';
import { formatDateTime } from '../utils/priority';
import type { EmailWithAnalysis } from '../types';

export const ConversationsPage: React.FC = () => {
  const { emails, loading, error, refreshEmails } = useEmails();

  // Group confirmed Gmail thread relationships strictly by threadId
  const threadGroups = useMemo(() => {
    const map = new Map<string, EmailWithAnalysis[]>();
    for (const email of emails) {
      const key = email.threadId?.trim();
      if (!key) continue;
      map.set(key, [...(map.get(key) ?? []), email]);
    }
    return [...map.entries()]
      .filter(([, msgs]) => msgs.length > 1 || msgs[0]?.analysis?.conversationSummary)
      .map(([threadId, msgs]) => {
        const ordered = [...msgs].sort((a, b) => {
          const ta = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
          const tb = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;
          return ta - tb;
        });
        const latest = ordered[ordered.length - 1];
        return { threadId, messages: ordered, latest };
      });
  }, [emails]);

  const possibleMatches = useMemo(() => {
    return emails.filter(
      (e) => e.analysis && e.analysis.possibleRelatedEmailIds.length > 0
    );
  }, [emails]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Conversation Intelligence
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Confirmed Gmail thread conversations are clearly separated from possible cross-thread matches.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : threadGroups.length === 0 && possibleMatches.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No conversation threads detected yet"
          description="When related Gmail threads or conversation summaries are stored in Supabase, they will appear here as timelines."
          actionLabel="Refresh"
          onAction={refreshEmails}
        />
      ) : (
        <div className="space-y-8">
          {/* Confirmed threads */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Confirmed Gmail Threads ({threadGroups.length})
              </h2>
            </div>

            {threadGroups.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No multi-message Gmail threads found yet.
              </p>
            ) : (
              <div className="space-y-4">
                {threadGroups.map(({ threadId, messages, latest }) => (
                  <div key={threadId} className="gp-card p-5">
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-3 sm:flex-row sm:items-start dark:border-white/[0.06]">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-500 dark:text-emerald-300">
                          Confirmed thread · {messages.length} message{messages.length === 1 ? '' : 's'}
                        </span>
                        <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                          {latest.subject}
                        </h3>
                      </div>
                      <PriorityBadge label={latest.analysis?.priorityLabel ?? null} />
                    </div>

                    {latest.analysis?.conversationSummary && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {latest.analysis.conversationSummary}
                      </p>
                    )}

                    <div className="mt-4 space-y-2 border-l-2 border-emerald-500/30 pl-4">
                      {messages.map((msg) => (
                        <Link
                          key={msg.id}
                          to={`/app/emails/${msg.id}`}
                          className="block rounded-xl border border-slate-200 p-3 transition-colors hover:border-blue-500/40 dark:border-white/[0.06] dark:bg-white/[0.02]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {msg.senderName}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {formatDateTime(msg.receivedAt)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                            {msg.analysis?.summary || msg.bodyText || msg.subject}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Possible related emails (NOT confirmed) */}
          {possibleMatches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquareWarning className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Possible Related Messages ({possibleMatches.length})
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Matched by sender or subject similarity across different threads. These are NOT confirmed same-thread conversations.
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {possibleMatches.map((email) => (
                  <Link
                    key={email.id}
                    to={`/app/emails/${email.id}`}
                    className="gp-card-interactive block border-amber-500/25 p-4"
                  >
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-500 dark:text-amber-300">
                      Possible match · {email.analysis?.possibleRelatedEmailIds.length} ref(s)
                    </span>
                    <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                      {email.subject}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {email.analysis?.relationshipExplanation ||
                        email.analysis?.conversationContext ||
                        'Open email detail to inspect context.'}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
