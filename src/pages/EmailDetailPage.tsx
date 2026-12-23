import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Brain,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Layers,
  Mail,
  ShieldAlert,
  Sparkles,
  Target,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEmails } from '../context/EmailsContext';
import { fetchEmailById } from '../services/emails';
import type { ContactDetailItem, EmailWithAnalysis } from '../types';
import { PriorityBadge, PriorityScore } from '../components/common/PriorityBadge';
import { ScoreProgressBar } from '../components/common/ScoreProgressBar';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../components/common/States';
import { formatDateTime, formatScore, getDisplayDateItem } from '../utils/priority';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  icon: Icon,
  defaultOpen = true,
  badge,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="gp-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 ring-1 ring-inset ring-blue-500/20 dark:text-blue-400">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
              {badge}
            </div>
            {subtitle && (
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>
      {open && (
        <div className="border-t border-slate-200 px-5 py-4 dark:border-white/[0.06]">
          {children}
        </div>
      )}
    </section>
  );
};

function renderContact(item: string | ContactDetailItem): string {
  if (typeof item === 'string') return item;
  const record = item as Record<string, unknown>;
  const groups: string[] = [];
  for (const [label, key] of [
    ['Email', 'emails'],
    ['Phone', 'phones'],
    ['URL', 'urls'],
    ['Address', 'addresses'],
  ] as const) {
    const val = record[key];
    if (Array.isArray(val) && val.length > 0) {
      groups.push(`${label}: ${val.map(String).join(', ')}`);
    }
  }
  if (groups.length > 0) return groups.join(' · ');
  const parts = [item.name, item.label || item.type, item.email, item.phone, item.value].filter(Boolean);
  return parts.join(' · ') || '';
}

export const EmailDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { emails } = useEmails();

  const cachedEmail = useMemo(() => emails.find((e) => e.id === id) ?? null, [emails, id]);
  const [email, setEmail] = useState<EmailWithAnalysis | null>(cachedEmail);
  const [loading, setLoading] = useState(!cachedEmail);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedEmail) {
      setEmail(cachedEmail);
      setLoading(false);
      return;
    }
    if (!id || !user) return;
    setLoading(true);
    fetchEmailById(user.id, id).then((res) => {
      setEmail(res.email);
      setError(res.error);
      setLoading(false);
    });
  }, [cachedEmail, id, user]);

  // Resolve confirmed related emails vs possible related emails without showing raw UUIDs
  const relatedEmails = useMemo(() => {
    if (!email?.analysis) return [];
    const ids = new Set(email.analysis.relatedEmailIds);
    return emails.filter((e) => e.id !== email.id && ids.has(e.id));
  }, [email, emails]);

  const possibleRelatedEmails = useMemo(() => {
    if (!email?.analysis) return [];
    const confirmedIds = new Set(email.analysis.relatedEmailIds);
    const possibleIds = new Set(email.analysis.possibleRelatedEmailIds);
    return emails.filter((e) => e.id !== email.id && possibleIds.has(e.id) && !confirmedIds.has(e.id));
  }, [email, emails]);

  if (loading) {
    return (
      <div className="space-y-4">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={() => navigate(0)} />;
  }

  if (!email) {
    return (
      <EmptyState
        icon={Mail}
        title="Email not found"
        description="This email could not be found in your authenticated Supabase records."
        actionLabel="Back to Priority Inbox"
        onAction={() => navigate('/app/priority-inbox')}
      />
    );
  }

  const analysis = email.analysis;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-white/[0.07]">
        <Link
          to="/app/priority-inbox"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Priority Inbox
        </Link>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge label={analysis?.priorityLabel ?? null} size="md" />
              {analysis?.category && (
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-300">
                  {analysis.category}
                </span>
              )}
              {analysis?.actionRequired && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-500 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Action Required
                </span>
              )}
              {analysis?.requiresHumanReview && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-500 ring-1 ring-inset ring-red-500/25 dark:text-red-300">
                  <UserCheck className="h-3 w-3" />
                  Human Review
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {email.subject}
            </h1>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              From <strong className="text-slate-800 dark:text-slate-200">{email.senderName}</strong>{' '}
              ({email.senderEmail}) · Received {formatDateTime(email.receivedAt)}
            </p>
          </div>

          <div className="gp-card shrink-0 px-5 py-3 text-right">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Priority Score
            </p>
            <PriorityScore
              score={analysis?.priorityScore}
              label={analysis?.priorityLabel ?? null}
              size="lg"
            />
          </div>
        </div>
      </div>

      {!analysis && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          This email does not yet have a corresponding record in <code className="font-mono">email_analysis</code>. Original message content is shown below.
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Primary Column */}
        <div className="space-y-5 lg:col-span-7">
          {/* B. AI Summary */}
          <SectionCard title="AI Summary" subtitle="Neutral overview and classification" icon={Brain}>
            {analysis ? (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {analysis.summary || 'No AI summary provided for this email.'}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Organization</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                      {analysis.organization || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Category</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                      {analysis.category || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">General Urgency</p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                      {analysis.generalUrgency || '—'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">No analysis record available.</p>
            )}
          </SectionCard>

          {/* A. Original Email */}
          <SectionCard title="Original Email" subtitle="Full stored message body and metadata" icon={Mail}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-2 dark:border-white/[0.06] dark:bg-white/[0.02]">
                <div>
                  <span className="text-slate-400">Sender:</span>{' '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {email.senderName} &lt;{email.senderEmail}&gt;
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Received:</span>{' '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {formatDateTime(email.receivedAt)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Source:</span>{' '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {email.sourceProvider || 'Email'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Status:</span>{' '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {email.status || 'Stored'}
                  </span>
                </div>
              </div>
              <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 dark:border-white/[0.06] dark:bg-[#070C1A] dark:text-slate-300">
                {email.bodyText || 'No message body text was stored for this email.'}
              </div>
            </div>
          </SectionCard>

          {/* G. Entity Extraction */}
          <SectionCard
            title="Entity Extraction"
            subtitle="Structured names, organizations, references, requests, and contacts"
            icon={Users}
            defaultOpen={false}
          >
            {analysis ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Names</p>
                    {analysis.extractedNames.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.extractedNames.map((n) => (
                          <span key={n} className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">
                            {n}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400">None extracted</p>
                    )}
                  </div>
                  <div>
                    <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Organizations</p>
                    {analysis.extractedOrganizations.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.extractedOrganizations.map((org) => (
                          <span key={org} className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-2 py-0.5 text-blue-600 dark:text-blue-300">
                            <Building2 className="h-3 w-3" />
                            {org}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400">None extracted</p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Reference Numbers</p>
                  {analysis.referenceNumbers.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.referenceNumbers.map((ref) => (
                        <span key={ref} className="rounded-md border border-slate-200 px-2 py-0.5 font-mono text-slate-700 dark:border-white/[0.1] dark:text-slate-200">
                          {ref}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400">None extracted</p>
                  )}
                </div>

                <div>
                  <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Requested Actions</p>
                  {analysis.requestedActions.length > 0 ? (
                    <ul className="list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-300">
                      {analysis.requestedActions.map((act) => (
                        <li key={act}>{act}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">None extracted</p>
                  )}
                </div>

                <div>
                  <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Contact Information</p>
                  {(() => {
                    const rendered = analysis.extractedContactDetails
                      .map((c) => renderContact(c))
                      .filter(Boolean);
                    return rendered.length > 0 ? (
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                        {rendered.map((text, idx) => (
                          <li key={idx} className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-white/[0.03]">
                            {text}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400">None extracted</p>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No entity data available.</p>
            )}
          </SectionCard>

          {/* I. Conversation Intelligence */}
          <SectionCard
            title="Conversation Intelligence"
            subtitle="Confirmed thread matches vs possible related messages"
            icon={GitBranch}
          >
            {analysis ? (
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-500 dark:text-emerald-300">
                    Relationship: {analysis.relationshipType || 'Standalone'}
                  </span>
                </div>

                {analysis.conversationSummary && (
                  <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                    {analysis.conversationSummary}
                  </p>
                )}

                {analysis.conversationContext && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-600 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-300">
                    <p className="mb-1 font-semibold text-slate-800 dark:text-slate-100">
                      Conversation Context
                    </p>
                    {analysis.conversationContext}
                  </div>
                )}

                {analysis.relationshipExplanation && (
                  <p className="text-slate-500 dark:text-slate-400">
                    {analysis.relationshipExplanation}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                    <p className="mb-2 font-semibold text-emerald-600 dark:text-emerald-300">
                      Confirmed Same-Thread Emails ({relatedEmails.length})
                    </p>
                    {relatedEmails.length === 0 ? (
                      <p className="text-slate-500 dark:text-slate-400">
                        {analysis.relatedEmailIds.length > 0
                          ? `${analysis.relatedEmailIds.length} related message reference(s) recorded outside current view.`
                          : 'No confirmed same-thread messages.'}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {relatedEmails.map((rel) => (
                          <Link
                            key={rel.id}
                            to={`/app/emails/${rel.id}`}
                            className="block rounded-lg bg-white/60 p-2 font-medium text-slate-800 hover:text-blue-500 dark:bg-white/[0.04] dark:text-slate-200"
                          >
                            {rel.subject}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                    <p className="mb-2 font-semibold text-amber-600 dark:text-amber-300">
                      Possible Related Emails ({possibleRelatedEmails.length})
                    </p>
                    {possibleRelatedEmails.length === 0 ? (
                      <p className="text-slate-500 dark:text-slate-400">
                        {analysis.possibleRelatedEmailIds.length > 0
                          ? `${analysis.possibleRelatedEmailIds.length} possible match reference(s) recorded outside current view.`
                          : 'No possible cross-thread matches.'}
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {possibleRelatedEmails.map((rel) => (
                          <Link
                            key={rel.id}
                            to={`/app/emails/${rel.id}`}
                            className="block rounded-lg bg-white/60 p-2 font-medium text-slate-800 hover:text-blue-500 dark:bg-white/[0.04] dark:text-slate-200"
                          >
                            {rel.subject}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No conversation intelligence available.</p>
            )}
          </SectionCard>
        </div>

        {/* Right Intelligence Column */}
        <div className="space-y-5 lg:col-span-5">
          {/* C. Priority Intelligence */}
          <SectionCard
            title="Priority Intelligence"
            subtitle="Weighted formula: 40% Goal · 30% Urgency · 20% Action · 10% Interest"
            icon={Sparkles}
          >
            {analysis ? (
              <div className="space-y-4">
                <ScoreProgressBar
                  label="Goal Relevance"
                  weight="40%"
                  score={analysis.goalRelevanceScore}
                  colorClass="bg-gradient-to-r from-violet-600 to-violet-400"
                />
                <ScoreProgressBar
                  label="Urgency"
                  weight="30%"
                  score={analysis.urgencyScore}
                  colorClass="bg-gradient-to-r from-orange-600 to-amber-400"
                />
                <ScoreProgressBar
                  label="Action Importance"
                  weight="20%"
                  score={analysis.actionImportanceScore}
                  colorClass="bg-gradient-to-r from-blue-600 to-cyan-400"
                />
                <ScoreProgressBar
                  label="Interest Match"
                  weight="10%"
                  score={analysis.interestMatchScore}
                  colorClass="bg-gradient-to-r from-emerald-600 to-teal-400"
                />

                {analysis.priorityExplanation && (
                  <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-3 text-xs leading-relaxed text-slate-700 dark:text-violet-100/90">
                    <p className="mb-1 font-semibold text-violet-600 dark:text-violet-300">
                      Why this score?
                    </p>
                    {analysis.priorityExplanation}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Priority breakdown is not yet available.</p>
            )}
          </SectionCard>

          {/* D. Personalization */}
          <SectionCard title="Personalization" subtitle="Matched goals and interests" icon={Target}>
            {analysis ? (
              <div className="space-y-3 text-xs">
                <div>
                  <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Matched Goals</p>
                  {analysis.matchedGoals.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.matchedGoals.map((g) => (
                        <span key={g} className="rounded-full bg-violet-500/15 px-2.5 py-0.5 font-medium text-violet-600 dark:text-violet-300">
                          {g}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400">No matched goals recorded.</p>
                  )}
                </div>

                <div>
                  <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-200">Matched Interests</p>
                  {analysis.matchedInterests.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.matchedInterests.map((i) => (
                        <span key={i} className="rounded-full bg-blue-500/15 px-2.5 py-0.5 font-medium text-blue-600 dark:text-blue-300">
                          {i}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400">No matched interests recorded.</p>
                  )}
                </div>

                {analysis.personalizationExplanation && (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 leading-relaxed text-slate-600 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-300">
                    {analysis.personalizationExplanation}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No personalization data available.</p>
            )}
          </SectionCard>

          {/* E. Recommended Action */}
          <SectionCard title="Recommended Action" icon={CheckCircle2}>
            {analysis ? (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Action Required</span>
                  <span className={`font-semibold ${analysis.actionRequired ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {analysis.actionRequired ? 'Yes' : 'No'}
                  </span>
                </div>
                {analysis.recommendedAction && (
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-slate-800 dark:text-amber-100">
                    {analysis.recommendedAction}
                  </div>
                )}
                {analysis.nextStep && (
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Next Step</p>
                    <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                      {analysis.nextStep}
                    </p>
                  </div>
                )}
                {analysis.suggestedOwner && (
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Suggested Owner</p>
                    <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                      {analysis.suggestedOwner}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No recommendation available.</p>
            )}
          </SectionCard>

          {/* F. Deadline Intelligence */}
          <SectionCard title="Deadline Intelligence" icon={CalendarClock}>
            {analysis &&
            (analysis.deadline ||
              analysis.importantDates.length > 0 ||
              analysis.extractedDates.length > 0) ? (
              <div className="space-y-3 text-xs">
                {analysis.deadline && (
                  <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                      Primary Deadline
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {analysis.deadline}
                    </p>
                  </div>
                )}
                {[...analysis.importantDates, ...analysis.extractedDates].length > 0 && (
                  <div className="space-y-2">
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      Important &amp; Extracted Dates
                    </p>
                    {[...analysis.importantDates, ...analysis.extractedDates].map((item, idx) => {
                      const { dateText, contextText } = getDisplayDateItem(item);
                      return (
                        <div
                          key={`${dateText}-${idx}`}
                          className="rounded-lg border border-slate-200 px-3 py-2 dark:border-white/[0.06] dark:bg-white/[0.02]"
                        >
                          <p className="font-semibold text-slate-900 dark:text-white">{dateText}</p>
                          {contextText && (
                            <p className="mt-0.5 text-slate-500 dark:text-slate-400">{contextText}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No deadlines or important dates were extracted from this email.
              </p>
            )}
          </SectionCard>

          {/* H. Department Routing */}
          <SectionCard title="Department Routing" icon={Layers}>
            {analysis?.recommendedDepartment ? (
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {analysis.recommendedDepartment}
                  </span>
                  {analysis.routingConfidence !== null && (
                    <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-semibold text-indigo-400 tabular-nums">
                      {formatScore(
                        analysis.routingConfidence <= 1
                          ? analysis.routingConfidence * 100
                          : analysis.routingConfidence
                      )}
                      % confidence
                    </span>
                  )}
                </div>
                {analysis.departmentReason && (
                  <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                    {analysis.departmentReason}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No department routing recommendation recorded.
              </p>
            )}
          </SectionCard>

          {/* J. Human Review */}
          <SectionCard title="Human Review" icon={ShieldAlert}>
            {analysis?.requiresHumanReview ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs leading-relaxed text-red-700 dark:text-red-200">
                <p className="font-semibold">Human review recommended</p>
                <p className="mt-1">
                  This message was flagged by the analysis pipeline for manual judgment due to
                  potential sensitivity, ambiguity, or high stakes.
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Not flagged for mandatory human review.
              </p>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
};
