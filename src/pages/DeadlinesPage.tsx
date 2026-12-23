import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CalendarDays, ChevronLeft, ChevronRight, List } from 'lucide-react';
import { useEmails } from '../context/EmailsContext';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';
import { getDeadlineStatus, parseDeadlineDate } from '../utils/priority';

export const DeadlinesPage: React.FC = () => {
  const { emails, loading, error, refreshEmails } = useEmails();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [sortOrder, setSortOrder] = useState<'soonest' | 'latest'>('soonest');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const deadlineEntries = useMemo(() => {
    const items = emails
      .filter((e) => Boolean(e.analysis?.deadline))
      .map((email) => {
        const raw = email.analysis!.deadline!;
        const parsed = parseDeadlineDate(raw);
        const status = getDeadlineStatus(raw);
        return { email, raw, parsed, status };
      });

    items.sort((a, b) => {
      const ta = a.parsed?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const tb = b.parsed?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return sortOrder === 'soonest' ? ta - tb : tb - ta;
    });
    return items;
  }, [emails, sortOrder]);

  const overdue = deadlineEntries.filter((d) => d.status === 'overdue');
  const upcoming = deadlineEntries.filter((d) => d.status !== 'overdue');

  const monthLabel = calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const firstDayOffset = calendarMonth.getDay();

  const deadlinesByDay = useMemo(() => {
    const map = new Map<number, typeof deadlineEntries>();
    for (const entry of deadlineEntries) {
      if (!entry.parsed) continue;
      if (
        entry.parsed.getFullYear() === calendarMonth.getFullYear() &&
        entry.parsed.getMonth() === calendarMonth.getMonth()
      ) {
        const day = entry.parsed.getDate();
        map.set(day, [...(map.get(day) ?? []), entry]);
      }
    }
    return map;
  }, [deadlineEntries, calendarMonth]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Important Deadlines
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-[#B3B3B3]">
            Only explicit deadlines stored in email analysis records are displayed here.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-neutral-200 bg-white p-1 dark:border-[#333333] dark:bg-[#1A1A1A]">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                view === 'list'
                  ? 'bg-[#FFFFFF] text-[#000000]'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-[#B3B3B3] dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                view === 'calendar'
                  ? 'bg-[#FFFFFF] text-[#000000]'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-[#B3B3B3] dark:hover:text-white'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Calendar
            </button>
          </div>

          {view === 'list' && (
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === 'soonest' ? 'latest' : 'soonest'))}
              className="gp-btn-secondary py-1.5 text-xs"
            >
              Sort: {sortOrder === 'soonest' ? 'Soonest' : 'Latest'}
            </button>
          )}
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : deadlineEntries.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No deadlines recorded"
          description="No emails in your Supabase analysis table currently include an extracted deadline."
          actionLabel="Refresh"
          onAction={refreshEmails}
        />
      ) : view === 'calendar' ? (
        <div className="gp-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">{monthLabel}</h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))
                }
                className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-100 dark:border-[#333333] dark:hover:bg-[#2A2A2A]"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))
                }
                className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-100 dark:border-[#333333] dark:hover:bg-[#2A2A2A]"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-neutral-500 dark:text-[#B3B3B3]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[82px] rounded-xl bg-neutral-50/40 dark:bg-[#1A1A1A]" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const items = deadlinesByDay.get(day) ?? [];
              return (
                <div
                  key={day}
                  className={`min-h-[82px] rounded-xl border p-2 ${
                    items.length > 0
                      ? 'border-[#333333] bg-[#242424]'
                      : 'border-neutral-200/70 bg-white dark:border-[#333333] dark:bg-white/[0.015]'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-neutral-500 dark:text-[#B3B3B3]">
                    {day}
                  </span>
                  <div className="mt-1 space-y-1">
                    {items.map((item) => (
                      <Link
                        key={item.email.id}
                        to={`/app/emails/${item.email.id}`}
                        className="block truncate rounded-md bg-[#242424] px-1.5 py-0.5 text-[10px] font-medium text-[#FFFFFF] hover:bg-[#333333] dark:text-[#E5E5E5]"
                        title={item.email.subject}
                      >
                        {item.email.subject}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {overdue.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] dark:text-[#E5E5E5]">
                Overdue ({overdue.length})
              </h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {overdue.map(({ email, raw }) => (
                  <Link
                    key={email.id}
                    to={`/app/emails/${email.id}`}
                    className="gp-card-interactive block border-[#333333] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFFFFF] dark:text-[#E5E5E5]">
                        <CalendarClock className="h-3.5 w-3.5" />
                        {raw}
                      </span>
                      <PriorityBadge label={email.analysis?.priorityLabel ?? null} />
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-neutral-900 dark:text-white line-clamp-1">
                      {email.subject}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-[#B3B3B3] line-clamp-2">
                      {email.analysis?.recommendedAction || email.analysis?.summary || email.senderName}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] dark:text-[#E5E5E5]">
              Upcoming &amp; Dated ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <p className="text-xs text-neutral-500">No upcoming deadlines.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {upcoming.map(({ email, raw, status }) => (
                  <Link key={email.id} to={`/app/emails/${email.id}`} className="gp-card-interactive block p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          status === 'today' || status === 'soon'
                            ? 'text-[#FFFFFF] dark:text-[#E5E5E5]'
                            : 'text-[#FFFFFF] dark:text-[#E5E5E5]'
                        }`}
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        {raw}
                      </span>
                      <PriorityBadge label={email.analysis?.priorityLabel ?? null} />
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-neutral-900 dark:text-white line-clamp-1">
                      {email.subject}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-[#B3B3B3] line-clamp-2">
                      {email.analysis?.recommendedAction || email.analysis?.summary || email.senderName}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
