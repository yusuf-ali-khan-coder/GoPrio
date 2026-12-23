import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Inbox, RotateCcw } from 'lucide-react';
import { useEmails } from '../context/EmailsContext';
import { EmailCard } from '../components/common/EmailCard';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';
import { FilterDropdown, SearchBar } from '../components/common/SearchFilterControls';

const PAGE_SIZE = 12;

export const PriorityInboxPage: React.FC = () => {
  const { emails, loading, error, refreshEmails, globalSearch, setGlobalSearch } = useEmails();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || 'all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [actionOnly, setActionOnly] = useState(searchParams.get('action') === 'true');
  const [goalOnly, setGoalOnly] = useState(searchParams.get('goal') === 'true');
  const [reviewOnly, setReviewOnly] = useState(searchParams.get('review') === 'true');
  const [sortBy, setSortBy] = useState('score-desc');
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const e of emails) {
      if (e.analysis?.category) set.add(e.analysis.category);
    }
    return [...set].sort();
  }, [emails]);

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const now = Date.now();

    const list = emails.filter((email) => {
      if (q) {
        const hay = [
          email.subject,
          email.senderName,
          email.senderEmail,
          email.analysis?.summary,
          email.analysis?.category,
          email.analysis?.organization,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (priorityFilter !== 'all') {
        if ((email.analysis?.priorityLabel ?? 'Pending') !== priorityFilter) return false;
      }

      if (categoryFilter !== 'all') {
        if (email.analysis?.category !== categoryFilter) return false;
      }

      if (dateFilter !== 'all' && email.receivedAt) {
        const diffDays = (now - new Date(email.receivedAt).getTime()) / 86400000;
        if (dateFilter === 'today' && diffDays > 1) return false;
        if (dateFilter === '7d' && diffDays > 7) return false;
        if (dateFilter === '30d' && diffDays > 30) return false;
      }

      if (actionOnly && !email.analysis?.actionRequired) return false;
      if (goalOnly && !email.analysis?.relevantToUserGoals) return false;
      if (reviewOnly && !email.analysis?.requiresHumanReview) return false;

      return true;
    });

    list.sort((a, b) => {
      const scoreA = a.analysis?.priorityScore ?? -1;
      const scoreB = b.analysis?.priorityScore ?? -1;
      const timeA = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
      const timeB = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;

      if (sortBy === 'score-asc') return scoreA - scoreB || timeB - timeA;
      if (sortBy === 'date-desc') return timeB - timeA;
      if (sortBy === 'date-asc') return timeA - timeB;
      return scoreB - scoreA || timeB - timeA;
    });

    return list;
  }, [emails, globalSearch, priorityFilter, categoryFilter, dateFilter, actionOnly, goalOnly, reviewOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setGlobalSearch('');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setDateFilter('all');
    setActionOnly(false);
    setGoalOnly(false);
    setReviewOnly(false);
    setSortBy('score-desc');
    setPage(1);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Priority Inbox
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-[#B3B3B3]">
            Emails ranked by AI priority score (Critical 80–100, High 60–79, Medium 40–59, Low 0–39).
          </p>
        </div>
        <span className="text-xs font-medium text-neutral-500 dark:text-[#B3B3B3] tabular-nums">
          {filtered.length} matching email{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      {/* Filter Toolbar */}
      <div className="gp-card space-y-3 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchBar
            value={globalSearch}
            onChange={(v) => {
              setGlobalSearch(v);
              setPage(1);
            }}
            className="flex-1"
          />

          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Priority filter"
              value={priorityFilter}
              onChange={(v) => {
                setPriorityFilter(v);
                setPage(1);
              }}
              options={[
                { label: 'All Priorities', value: 'all' },
                { label: 'Critical (80–100)', value: 'Critical' },
                { label: 'High (60–79)', value: 'High' },
                { label: 'Medium (40–59)', value: 'Medium' },
                { label: 'Low (0–39)', value: 'Low' },
                { label: 'Pending Analysis', value: 'Pending' },
              ]}
            />

            <FilterDropdown
              label="Category filter"
              value={categoryFilter}
              onChange={(v) => {
                setCategoryFilter(v);
                setPage(1);
              }}
              options={[
                { label: 'All Categories', value: 'all' },
                ...categories.map((c) => ({ label: c, value: c })),
              ]}
            />

            <FilterDropdown
              label="Date filter"
              value={dateFilter}
              onChange={(v) => {
                setDateFilter(v);
                setPage(1);
              }}
              options={[
                { label: 'Any Time', value: 'all' },
                { label: 'Last 24 hours', value: 'today' },
                { label: 'Last 7 days', value: '7d' },
                { label: 'Last 30 days', value: '30d' },
              ]}
            />

            <FilterDropdown
              label="Sort order"
              value={sortBy}
              onChange={setSortBy}
              options={[
                { label: 'Highest Priority', value: 'score-desc' },
                { label: 'Lowest Priority', value: 'score-asc' },
                { label: 'Newest First', value: 'date-desc' },
                { label: 'Oldest First', value: 'date-asc' },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { label: 'Action Required', active: actionOnly, toggle: () => setActionOnly((v) => !v) },
            { label: 'Goal-Relevant', active: goalOnly, toggle: () => setGoalOnly((v) => !v) },
            { label: 'Human Review', active: reviewOnly, toggle: () => setReviewOnly((v) => !v) },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                chip.toggle();
                setPage(1);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                chip.active
                  ? 'border-[#333333] bg-[#242424] text-[#FFFFFF] dark:text-[#E5E5E5]'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-[#333333] dark:bg-[#1A1A1A] dark:text-[#B3B3B3] dark:hover:text-neutral-200'
              }`}
            >
              {chip.label}
            </button>
          ))}

          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#B3B3B3] dark:hover:bg-[#2A2A2A] dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={emails.length === 0 ? 'No emails in your inbox yet' : 'No emails match your filters'}
          description={
            emails.length === 0
              ? 'Processed emails stored in Supabase will appear here automatically ranked by priority.'
              : 'Try clearing one or more filters or broadening your search term.'
          }
          actionLabel={emails.length === 0 ? 'Refresh' : 'Reset filters'}
          onAction={emails.length === 0 ? refreshEmails : resetFilters}
        />
      ) : (
        <div className="space-y-3">
          {paginated.map((email) => (
            <EmailCard
              key={email.id}
              email={email}
              onClick={() => navigate(`/app/emails/${email.id}`)}
            />
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-neutral-500 dark:text-[#B3B3B3]">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="gp-btn-secondary py-1.5 text-xs"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="gp-btn-secondary py-1.5 text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
