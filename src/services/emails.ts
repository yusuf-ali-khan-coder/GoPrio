import { ANALYSIS_TABLE, EMAILS_TABLE, getSupabaseClient, isSupabaseConfigured } from './supabase';
import type {
  DashboardMetrics,
  EmailAnalysisRow,
  EmailRow,
  EmailWithAnalysis,
  NormalizedAnalysis,
} from '../types';
import {
  calculatePriorityScore,
  normalizePriorityLabel,
  sortEmailsByPriority,
  toContactItems,
  toDateItems,
  toStringArray,
} from '../utils/priority';

export interface FetchEmailsResult {
  emails: EmailWithAnalysis[];
  error: string | null;
  warnings: string[];
  configured: boolean;
}

function toNullableNumber(value: unknown): number | null {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return null;
}

export function normalizeAnalysis(row: EmailAnalysisRow | null | undefined): NormalizedAnalysis | null {
  if (!row) return null;

  const goalRelevanceScore = toNullableNumber(row.goal_relevance_score);
  const urgencyScore = toNullableNumber(row.urgency_score);
  const actionImportanceScore = toNullableNumber(row.action_importance_score);
  const interestMatchScore = toNullableNumber(row.interest_match_score);

  let priorityScore = toNullableNumber(row.priority_score);
  if (
    priorityScore === null &&
    (goalRelevanceScore !== null ||
      urgencyScore !== null ||
      actionImportanceScore !== null ||
      interestMatchScore !== null)
  ) {
    priorityScore = calculatePriorityScore(
      goalRelevanceScore ?? 0,
      urgencyScore ?? 0,
      actionImportanceScore ?? 0,
      interestMatchScore ?? 0
    );
  }

  return {
    category: row.category ?? null,
    summary: row.summary ?? null,
    organization: row.organization ?? null,
    deadline: row.deadline ?? null,
    generalUrgency: row.general_urgency ?? null,
    goalRelevanceScore,
    urgencyScore,
    actionImportanceScore,
    interestMatchScore,
    priorityScore,
    priorityLabel: normalizePriorityLabel(row.priority_label, priorityScore),
    relevantToUserGoals: Boolean(row.relevant_to_user_goals),
    actionRequired: Boolean(row.action_required),
    personalizationExplanation: row.personalization_explanation ?? null,
    priorityExplanation: row.priority_explanation ?? null,
    recommendedAction: row.recommended_action ?? null,
    importantDates: toDateItems(row.important_dates),
    matchedGoals: toStringArray(row.matched_goals),
    matchedInterests: toStringArray(row.matched_interests),
    extractedNames: toStringArray(row.extracted_names),
    extractedOrganizations: toStringArray(row.extracted_organizations),
    extractedDates: toDateItems(row.extracted_dates),
    referenceNumbers: toStringArray(row.reference_numbers),
    requestedActions: toStringArray(row.requested_actions),
    extractedContactDetails: toContactItems(row.extracted_contact_details),
    recommendedDepartment: row.recommended_department ?? null,
    departmentReason: row.department_reason ?? null,
    routingConfidence: toNullableNumber(row.routing_confidence),
    suggestedOwner: row.suggested_owner ?? null,
    nextStep: row.next_step ?? null,
    requiresHumanReview: Boolean(row.requires_human_review),
    conversationSummary: row.conversation_summary ?? null,
    relatedThreadId: row.related_thread_id ?? null,
    conversationContext: row.conversation_context ?? null,
    relationshipType: row.relationship_type ?? null,
    relationshipExplanation: row.relationship_explanation ?? null,
    relatedEmailIds: toStringArray(row.related_email_ids),
    possibleRelatedEmailIds: toStringArray(row.possible_related_email_ids),
    createdAt: row.created_at ?? null,
  };
}

function normalizeEmail(row: EmailRow, analysisRow: EmailAnalysisRow | null | undefined): EmailWithAnalysis {
  return {
    id: row.id,
    userId: row.user_id ?? null,
    gmailMessageId: row.gmail_message_id ?? null,
    threadId: row.thread_id ?? null,
    senderName: row.sender_name?.trim() || row.sender_email?.trim() || 'Unknown Sender',
    senderEmail: row.sender_email?.trim() || '—',
    subject: row.subject?.trim() || '(No subject)',
    bodyText: row.body_text ?? '',
    receivedAt: row.received_at ?? row.created_at ?? null,
    sourceProvider: row.source_provider ?? null,
    status: row.status ?? null,
    analysis: normalizeAnalysis(analysisRow),
  };
}

/**
 * Fetches emails and their corresponding email_analysis rows for the
 * authenticated user. Uses separate scoped queries joined client-side by
 * email_id so it stays resilient even if a foreign-key relationship name
 * differs in the live Supabase schema.
 */
export async function fetchUserEmails(userId: string): Promise<FetchEmailsResult> {
  if (!isSupabaseConfigured()) {
    return {
      emails: [],
      error: null,
      warnings: ['Supabase environment variables are not configured yet.'],
      configured: false,
    };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      emails: [],
      error: 'Unable to initialize Supabase client.',
      warnings: [],
      configured: false,
    };
  }

  const warnings: string[] = [];

  try {
    const { data: emailRows, error: emailError } = await supabase
      .from(EMAILS_TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('received_at', { ascending: false });

    if (emailError) {
      return {
        emails: [],
        error: emailError.message,
        warnings,
        configured: true,
      };
    }

    const rows = (emailRows ?? []) as EmailRow[];
    if (rows.length === 0) {
      return { emails: [], error: null, warnings, configured: true };
    }

    const emailIds = rows.map((r) => r.id).filter(Boolean);
    const analysisMap = new Map<string, EmailAnalysisRow>();

    const { data: analysisRows, error: analysisError } = await supabase
      .from(ANALYSIS_TABLE)
      .select('*')
      .eq('user_id', userId)
      .in('email_id', emailIds);

    if (analysisError) {
      warnings.push(`Could not load email analysis records: ${analysisError.message}`);
    } else if (analysisRows) {
      for (const a of analysisRows as EmailAnalysisRow[]) {
        if (a.email_id && !analysisMap.has(a.email_id)) {
          analysisMap.set(a.email_id, a);
        }
      }
    }

    const combined = rows.map((row) => normalizeEmail(row, analysisMap.get(row.id)));
    return {
      emails: sortEmailsByPriority(combined),
      error: null,
      warnings,
      configured: true,
    };
  } catch (err) {
    return {
      emails: [],
      error: err instanceof Error ? err.message : 'Unexpected error while loading emails.',
      warnings,
      configured: true,
    };
  }
}

export async function fetchEmailById(
  userId: string,
  emailId: string
): Promise<{ email: EmailWithAnalysis | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { email: null, error: 'Supabase is not configured.' };
  }

  try {
    const { data: emailRow, error: emailError } = await supabase
      .from(EMAILS_TABLE)
      .select('*')
      .eq('user_id', userId)
      .eq('id', emailId)
      .maybeSingle();

    if (emailError) return { email: null, error: emailError.message };
    if (!emailRow) return { email: null, error: null };

    const { data: analysisRow } = await supabase
      .from(ANALYSIS_TABLE)
      .select('*')
      .eq('user_id', userId)
      .eq('email_id', emailId)
      .maybeSingle();

    return {
      email: normalizeEmail(emailRow as EmailRow, (analysisRow as EmailAnalysisRow) ?? null),
      error: null,
    };
  } catch (err) {
    return {
      email: null,
      error: err instanceof Error ? err.message : 'Failed to load email details.',
    };
  }
}

export type EmailReviewStatus = 'pending_review' | 'reviewed' | 'completed';

export async function updateEmailStatus(
  userId: string,
  emailId: string,
  nextStatus: EmailReviewStatus
): Promise<{ ok: boolean; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  try {
    const { error } = await supabase
      .from(EMAILS_TABLE)
      .update({ status: nextStatus })
      .eq('user_id', userId)
      .eq('id', emailId);

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to update email status.',
    };
  }
}

export function computeDashboardMetrics(emails: EmailWithAnalysis[]): DashboardMetrics {
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;
  let unanalyzedCount = 0;
  let actionRequiredCount = 0;
  let goalRelevantCount = 0;
  let pendingHumanReviewCount = 0;

  for (const email of emails) {
    const analysis = email.analysis;
    if (!analysis) {
      unanalyzedCount += 1;
      continue;
    }

    switch (analysis.priorityLabel) {
      case 'Critical':
        criticalCount += 1;
        break;
      case 'High':
        highCount += 1;
        break;
      case 'Medium':
        mediumCount += 1;
        break;
      case 'Low':
        lowCount += 1;
        break;
      default:
        unanalyzedCount += 1;
        break;
    }

    if (analysis.actionRequired && email.status !== 'completed') actionRequiredCount += 1;
    if (analysis.relevantToUserGoals) goalRelevantCount += 1;
    if (analysis.requiresHumanReview) pendingHumanReviewCount += 1;
  }

  return {
    totalEmails: emails.length,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    unanalyzedCount,
    actionRequiredCount,
    goalRelevantCount,
    pendingHumanReviewCount,
  };
}
