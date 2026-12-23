import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEmails } from '../context/EmailsContext';
import { ChartCard } from '../components/common/ChartCard';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0D1426',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  fontSize: 12,
  color: '#F1F5F9',
};

function countBy(values: Array<string | null | undefined>): Array<{ name: string; count: number }> {
  const map = new Map<string, number>();
  for (const v of values) {
    if (!v || !v.trim()) continue;
    const key = v.trim();
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export const InsightsPage: React.FC = () => {
  const { emails, loading, error, metrics, refreshEmails } = useEmails();

  const volumeByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of emails) {
      if (!e.receivedAt) continue;
      const d = new Date(e.receivedAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toISOString().slice(0, 10);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date: new Date(date + 'T00:00:00').toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
        count,
      }));
  }, [emails]);

  const priorityData = useMemo(
    () => [
      { name: 'Critical', value: metrics.criticalCount, color: '#EF4444' },
      { name: 'High', value: metrics.highCount, color: '#F97316' },
      { name: 'Medium', value: metrics.mediumCount, color: '#EAB308' },
      { name: 'Low', value: metrics.lowCount, color: '#22C55E' },
    ],
    [metrics]
  );

  const categoryData = useMemo(() => countBy(emails.map((e) => e.analysis?.category)).slice(0, 8), [emails]);
  const departmentData = useMemo(
    () => countBy(emails.map((e) => e.analysis?.recommendedDepartment)).slice(0, 8),
    [emails]
  );
  const urgencyData = useMemo(() => countBy(emails.map((e) => e.analysis?.generalUrgency)), [emails]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Insights &amp; Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Dynamic visualizations calculated from your stored Supabase email and analysis tables.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={refreshEmails} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : emails.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Insufficient data for analytics"
          description="Charts will populate automatically once analyzed emails are saved in Supabase for your account."
          actionLabel="Refresh"
          onAction={refreshEmails}
        />
      ) : (
        <div className="space-y-5">
          {/* Quick Ratio Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="gp-card p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Action Required Share
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.totalEmails > 0
                  ? `${Math.round((metrics.actionRequiredCount / metrics.totalEmails) * 100)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.actionRequiredCount} of {metrics.totalEmails} emails
              </p>
            </div>
            <div className="gp-card p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Goal-Relevant Share
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.totalEmails > 0
                  ? `${Math.round((metrics.goalRelevantCount / metrics.totalEmails) * 100)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.goalRelevantCount} matching career goals
              </p>
            </div>
            <div className="gp-card p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Human Review Flagged
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.totalEmails > 0
                  ? `${Math.round((metrics.pendingHumanReviewCount / metrics.totalEmails) * 100)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.pendingHumanReviewCount} requiring review
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <ChartCard
              title="Email Volume Over Time"
              subtitle="Count of stored emails by received date"
              className="lg:col-span-8"
            >
              {volumeByDate.length === 0 ? (
                <EmptyState compact title="No dated emails" description="Emails lack received_at timestamps." />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={volumeByDate}>
                      <defs>
                        <linearGradient id="gpVolGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                      <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#6366F1"
                        strokeWidth={2}
                        fill="url(#gpVolGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Priority Distribution"
              subtitle="Critical, High, Medium, Low counts"
              className="lg:col-span-4"
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityData.filter((d) => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {priorityData
                        .filter((d) => d.value > 0)
                        .map((entry) => (
                          <Cell key={entry.name} fill={entry.color} stroke="none" />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <ChartCard title="Category Distribution" subtitle="Top categories in email_analysis">
              {categoryData.length === 0 ? (
                <EmptyState compact title="No categories" description="No category values recorded." />
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={96} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="count" fill="#7C3AED" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Department Distribution" subtitle="Recommended routing breakdown">
              {departmentData.length === 0 ? (
                <EmptyState compact title="No departments" description="No department recommendations recorded." />
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentData} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={96} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="count" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Urgency Distribution" subtitle="General urgency levels from Gemini">
              {urgencyData.length === 0 ? (
                <EmptyState compact title="No urgency values" description="No urgency ratings recorded." />
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={urgencyData} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={96} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="count" fill="#06B6D4" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </div>
        </div>
      )}
    </div>
  );
};
