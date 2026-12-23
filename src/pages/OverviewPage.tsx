import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  CalendarClock,
  CheckSquare,
  Flame,
  Inbox,
  Mail,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { DashboardStatCard } from '../components/common/DashboardStatCard';
import { ChartCard } from '../components/common/ChartCard';
import { EmailCard } from '../components/common/EmailCard';
import { EmptyState, ErrorBanner, InfoBanner, LoadingSkeleton } from '../components/common/States';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { useEmails } from '../context/EmailsContext';
import { formatRelativeTime, parseDeadlineDate, sortEmailsByPriority } from '../utils/priority';

export const OverviewPage: React.FC = () => {
  const { emails, loading, error, warnings, metrics, refreshEmails } = useEmails();
  const navigate = useNavigate();

  const priorityData = useMemo(
    () => [
      { name: 'Critical', value: metrics.criticalCount, color: '#EF4444' },
      { name: 'High', value: metrics.highCount, color: '#F97316' },
      { name: 'Medium', value: metrics.mediumCount, color: '#EAB308' },
      { name: 'Low', value: metrics.lowCount, color: '#22C55E' },
    ],
    [metrics]
  );

  const hasPriorityData = priorityData.some((d) => d.value > 0);

  const priorityPreview = useMemo(() => sortEmailsByPriority(emails).slice(0, 5), [emails]);

  const upcomingDeadlines = useMemo(() => {
    return emails
      .filter((e) => Boolean(e.analysis?.deadline))
      .sort((a, b) => {
        const da = parseDeadlineDate(a.analysis?.deadline)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        const db = parseDeadlineDate(b.analysis?.deadline)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        return da - db;
      })
      .slice(0, 5);
  }, [emails]);

  const actionItems = useMemo(() => {
    return sortEmailsByPriority(emails.filter((e) => e.analysis?.actionRequired)).slice(0, 4);
  }, [emails]);

  const goalOpportunities = useMemo(() => {
    return sortEmailsByPriority(emails.filter((e) => e.analysis?.relevantToUserGoals)).slice(0, 4);
  }, [emails]);

  const recentActivity = useMemo(() => {
    return [...emails]
      .sort((a, b) => {
        const ta = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
        const tb = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;
        return tb - ta;
      })
      .slice(0, 5);
  }, [emails]);

  const aiInsightSummary = useMemo(() => {
    if (emails.length === 0) return null;
    const categoryCounts = new Map<string, number>();
    let analyzedCount = 0;
    let totalScore = 0;
    let scoredCount = 0;
    for (const e of emails) {
      if (e.analysis) {
        analyzedCount += 1;
        if (e.analysis.category) {
          categoryCounts.set(e.analysis.category, (categoryCounts.get(e.analysis.category) ?? 0) + 1);
        }
        if (typeof e.analysis.priorityScore === 'number') {
          totalScore += e.analysis.priorityScore;
          scoredCount += 1;
        }
      }
    }
    const topCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    const avgScore = scoredCount > 0 ? Math.round((totalScore / scoredCount) * 10) / 10 : null;
    return { analyzedCount, topCategory, avgScore };
  }, [emails]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time snapshot calculated exclusively from your stored Supabase email intelligence.
          </p>
        </div>
        <Link to="/app/priority-inbox" className="gp-btn-primary self-start text-xs sm:self-auto">
          Open Priority Inbox
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}
      {warnings.map((w) => (
        <InfoBanner key={w} title="Database Query Notice" description={w} />
      ))}

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <DashboardStatCard
          title="Total Emails"
          value={metrics.totalEmails}
          icon={Mail}
          accent="blue"
          onClick={() => navigate('/app/all-emails')}
        />
        <DashboardStatCard
          title="Critical"
          value={metrics.criticalCount}
          icon={AlertOctagon}
          accent="red"
          subtitle="Score 80–100"
          onClick={() => navigate('/app/priority-inbox?priority=Critical')}
        />
        <DashboardStatCard
          title="High Priority"
          value={metrics.highCount}
          icon={Flame}
          accent="orange"
          subtitle="Score 60–79"
          onClick={() => navigate('/app/priority-inbox?priority=High')}
        />
        <DashboardStatCard
          title="Action Required"
          value={metrics.actionRequiredCount}
          icon={CheckSquare}
          accent="amber"
          onClick={() => navigate('/app/action-required')}
        />
        <DashboardStatCard
          title="Goal-Relevant"
          value={metrics.goalRelevantCount}
          icon={Target}
          accent="violet"
          onClick={() => navigate('/app/priority-inbox?goal=true')}
        />
        <DashboardStatCard
          title="Human Review"
          value={metrics.pendingHumanReviewCount}
          icon={UserCheck}
          accent="emerald"
          onClick={() => navigate('/app/priority-inbox?review=true')}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : emails.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No emails synced yet"
          description="Once your Gmail → n8n → Gemini → Supabase workflow saves processed emails for your account, your prioritized dashboard, deadlines, and insights will appear here automatically."
          actionLabel="Refresh from Supabase"
          onAction={refreshEmails}
        />
      ) : (
        <>
          {/* Priority Distribution + Priority Inbox Preview */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <ChartCard
              title="Priority Distribution"
              subtitle="Breakdown across Critical, High, Medium, and Low bands"
              className="lg:col-span-4"
            >
              {hasPriorityData ? (
                <div className="flex h-full flex-col gap-5">
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={priorityData.filter((d) => d.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {priorityData
                            .filter((d) => d.value > 0)
                            .map((entry) => (
                              <Cell key={entry.name} fill={entry.color} stroke="none" />
                            ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0D1426',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: 12,
                            fontSize: 12,
                            color: '#F1F5F9',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex flex-1 flex-col justify-center gap-3">
                    {priorityData.map((band) => {
                      const pct =
                        metrics.totalEmails > 0
                          ? Math.round((band.value / metrics.totalEmails) * 100)
                          : 0;
                      return (
                        <div
                          key={band.name}
                          className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-white/[0.06] dark:bg-white/[0.02]"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2.5 font-medium text-slate-600 dark:text-slate-300">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: band.color }}
                              />
                              {band.name}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                                {pct}%
                              </span>
                              <span className="w-6 text-right text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                                {band.value}
                              </span>
                            </div>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.06]">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, backgroundColor: band.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <EmptyState
                  compact
                  title="No scored emails yet"
                  description="Emails exist, but none contain priority analysis records yet."
                />
              )}
            </ChartCard>

            <ChartCard
              title="Priority Inbox Preview"
              subtitle="Highest-priority emails sorted by score and received date"
              className="lg:col-span-8"
              action={
                <Link
                  to="/app/priority-inbox"
                  className="text-xs font-semibold text-blue-500 hover:text-blue-400"
                >
                  View all
                </Link>
              }
            >
              <div className="space-y-2.5">
                {priorityPreview.map((email) => (
                  <EmailCard
                    key={email.id}
                    email={email}
                    compact
                    onClick={() => navigate(`/app/emails/${email.id}`)}
                  />
                ))}
              </div>
            </ChartCard>
          </div>

          {/* Deadlines + Action Required + Goal-Relevant Opportunities */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <ChartCard
              title="Upcoming Deadlines"
              subtitle="Explicit deadlines stored in email analysis"
              action={
                <Link to="/app/deadlines" className="text-xs font-semibold text-blue-500 hover:text-blue-400">
                  All
                </Link>
              }
            >
              {upcomingDeadlines.length === 0 ? (
                <EmptyState
                  compact
                  icon={CalendarClock}
                  title="No deadlines detected"
                  description="No stored email analysis records currently include a deadline."
                />
              ) : (
                <div className="space-y-2.5">
                  {upcomingDeadlines.map((email) => (
                    <button
                      key={email.id}
                      type="button"
                      onClick={() => navigate(`/app/emails/${email.id}`)}
                      className="flex w-full items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-blue-500/40 dark:border-white/[0.06] dark:bg-white/[0.02]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {email.subject}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-500 dark:text-blue-400">
                          <CalendarClock className="h-3 w-3" />
                          {email.analysis?.deadline}
                        </p>
                      </div>
                      <PriorityBadge label={email.analysis?.priorityLabel ?? null} />
                    </button>
                  ))}
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Action Required"
              subtitle="Messages flagged action_required = true"
              action={
                <Link
                  to="/app/action-required"
                  className="text-xs font-semibold text-blue-500 hover:text-blue-400"
                >
                  All
                </Link>
              }
            >
              {actionItems.length === 0 ? (
                <EmptyState
                  compact
                  icon={CheckSquare}
                  title="No pending actions"
                  description="No emails are currently flagged as requiring action."
                />
              ) : (
                <div className="space-y-2.5">
                  {actionItems.map((email) => (
                    <button
                      key={email.id}
                      type="button"
                      onClick={() => navigate(`/app/emails/${email.id}`)}
                      className="w-full rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-amber-500/40 dark:border-white/[0.06] dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {email.subject}
                        </p>
                        <PriorityBadge label={email.analysis?.priorityLabel ?? null} />
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {email.analysis?.recommendedAction || email.analysis?.nextStep || 'Review email details.'}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Goal-Relevant Opportunities"
              subtitle="Emails matching your career goals and interests"
            >
              {goalOpportunities.length === 0 ? (
                <EmptyState
                  compact
                  icon={Target}
                  title="No goal matches yet"
                  description="No analyzed emails are currently flagged as relevant to your goals."
                />
              ) : (
                <div className="space-y-2.5">
                  {goalOpportunities.map((email) => (
                    <button
                      key={email.id}
                      type="button"
                      onClick={() => navigate(`/app/emails/${email.id}`)}
                      className="w-full rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-violet-500/40 dark:border-white/[0.06] dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {email.subject}
                        </p>
                        <span className="shrink-0 text-[11px] font-semibold text-violet-400 tabular-nums">
                          {email.analysis?.priorityScore ?? '—'}
                        </span>
                      </div>
                      {email.analysis?.matchedGoals && email.analysis.matchedGoals.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {email.analysis.matchedGoals.slice(0, 2).map((goal) => (
                            <span
                              key={goal}
                              className="rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-300"
                            >
                              {goal}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </ChartCard>
          </div>

          {/* Recent Activity + AI Insights */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <ChartCard
              title="Recent Activity"
              subtitle="Most recently received emails in Supabase"
              className="lg:col-span-7"
            >
              <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {recentActivity.map((email) => (
                  <button
                    key={email.id}
                    type="button"
                    onClick={() => navigate(`/app/emails/${email.id}`)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {email.subject}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {email.senderName} · {formatRelativeTime(email.receivedAt)}
                      </p>
                    </div>
                    <PriorityBadge label={email.analysis?.priorityLabel ?? null} />
                  </button>
                ))}
              </div>
            </ChartCard>

            <ChartCard
              title="AI Insights Summary"
              subtitle="Derived directly from stored Gemini analysis records"
              className="lg:col-span-5"
            >
              {aiInsightSummary ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/10 p-3.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      <strong>{aiInsightSummary.analyzedCount}</strong> of{' '}
                      <strong>{metrics.totalEmails}</strong> stored emails include Gemini analysis
                      records.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Avg Priority Score</p>
                      <p className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                        {aiInsightSummary.avgScore ?? '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Top Category</p>
                      <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {aiInsightSummary.topCategory ?? '—'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/app/insights"
                    className="gp-btn-secondary w-full justify-center text-xs"
                  >
                    Open full Insights &amp; Analytics
                  </Link>
                </div>
              ) : (
                <EmptyState compact title="Insufficient data" description="Analyze emails to generate insights." />
              )}
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
};
