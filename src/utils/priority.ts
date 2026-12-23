import type { ContactDetailItem, EmailWithAnalysis, ExtractedDateItem, PriorityLabel } from '../types';

/**
 * Exact GoPrio priority formula from the n8n workflow:
 * priority_score =
 *   (goal_relevance × 0.40) +
 *   (urgency × 0.30) +
 *   (action_importance × 0.20) +
 *   (interest_match × 0.10)
 */
export function calculatePriorityScore(
  goalRelevance: number,
  urgency: number,
  actionImportance: number,
  interestMatch: number
): number {
  const score =
    clampScore(goalRelevance) * 0.4 +
    clampScore(urgency) * 0.3 +
    clampScore(actionImportance) * 0.2 +
    clampScore(interestMatch) * 0.1;
  return Math.round(score * 10) / 10;
}

export function clampScore(value: number | null | undefined): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

export function getPriorityLabelFromScore(score: number | null | undefined): PriorityLabel | null {
  if (typeof score !== 'number' || Number.isNaN(score)) return null;
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

export function normalizePriorityLabel(
  rawLabel: string | null | undefined,
  score: number | null | undefined
): PriorityLabel | null {
  if (rawLabel) {
    const clean = rawLabel.trim().toLowerCase();
    if (clean === 'critical') return 'Critical';
    if (clean === 'high') return 'High';
    if (clean === 'medium') return 'Medium';
    if (clean === 'low') return 'Low';
  }
  return getPriorityLabelFromScore(score);
}

export function getPriorityStyles(label: PriorityLabel | null): {
  badge: string;
  dot: string;
  text: string;
  bar: string;
  ring: string;
  hex: string;
} {
  switch (label) {
    case 'Critical':
      return {
        badge: 'bg-neutral-900 text-white border-neutral-900 dark:bg-[#FFFFFF] dark:text-[#000000] dark:border-[#FFFFFF]',
        dot: 'bg-white dark:bg-[#000000]',
        text: 'text-neutral-900 dark:text-[#FFFFFF]',
        bar: 'bg-neutral-900 dark:bg-[#FFFFFF]',
        ring: 'ring-white/30',
        hex: '#FFFFFF',
      };
    case 'High':
      return {
        badge: 'bg-neutral-200 text-neutral-900 border-neutral-400 dark:bg-[#2E2E2E] dark:text-[#FFFFFF] dark:border-[#666666]',
        dot: 'bg-neutral-700 dark:bg-[#D4D4D4]',
        text: 'text-neutral-800 dark:text-[#E5E5E5]',
        bar: 'bg-neutral-700 dark:bg-[#D4D4D4]',
        ring: 'ring-white/20',
        hex: '#B3B3B3',
      };
    case 'Medium':
      return {
        badge: 'bg-neutral-100 text-neutral-700 border-neutral-300 dark:bg-[#242424] dark:text-[#D4D4D4] dark:border-[#4A4A4A]',
        dot: 'bg-neutral-500 dark:bg-[#999999]',
        text: 'text-neutral-700 dark:text-[#B3B3B3]',
        bar: 'bg-neutral-500 dark:bg-[#8A8A8A]',
        ring: 'ring-white/15',
        hex: '#737373',
      };
    case 'Low':
      return {
        badge: 'bg-neutral-50 text-neutral-600 border-neutral-200 dark:bg-[#1A1A1A] dark:text-[#B3B3B3] dark:border-[#333333]',
        dot: 'bg-neutral-400 dark:bg-[#666666]',
        text: 'text-neutral-500 dark:text-[#8A8A8A]',
        bar: 'bg-neutral-400 dark:bg-[#525252]',
        ring: 'ring-white/10',
        hex: '#4A4A4A',
      };
    default:
      return {
        badge: 'bg-neutral-100 text-neutral-500 border-neutral-200 dark:bg-[#1A1A1A] dark:text-[#B3B3B3] dark:border-[#333333]',
        dot: 'bg-neutral-400 dark:bg-[#666666]',
        text: 'text-neutral-500 dark:text-[#B3B3B3]',
        bar: 'bg-neutral-400 dark:bg-[#525252]',
        ring: 'ring-white/10',
        hex: '#525252',
      };
  }
}

export function formatScore(score: number | null | undefined): string {
  if (typeof score !== 'number' || Number.isNaN(score)) return '—';
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function formatDate(iso: string | null | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!iso) return 'Unknown date';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(
    undefined,
    options ?? { month: 'short', day: 'numeric', year: 'numeric' }
  );
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'Unknown date';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(iso, { month: 'short', day: 'numeric' });
}

export function parseDeadlineDate(raw: string | null | undefined): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getDeadlineStatus(raw: string | null | undefined): 'overdue' | 'today' | 'soon' | 'upcoming' | 'unparsed' {
  const date = parseDeadlineDate(raw);
  if (!date) return 'unparsed';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((targetDay - startOfToday) / 86400000);
  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 3) return 'soon';
  return 'upcoming';
}

export function toStringArray(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (typeof item === 'number' || typeof item === 'boolean') return String(item);
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          return String(obj.name ?? obj.label ?? obj.title ?? obj.value ?? obj.text ?? JSON.stringify(obj));
        }
        return '';
      })
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return toStringArray(parsed);
      } catch {
        // fall through
      }
    }
    return [trimmed];
  }
  return [];
}

export function toDateItems(value: unknown): Array<string | ExtractedDateItem> {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.filter((item): item is string | ExtractedDateItem => {
      return typeof item === 'string' || (typeof item === 'object' && item !== null);
    });
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return toDateItems(parsed);
      } catch {
        // fall through
      }
    }
    return [trimmed];
  }
  return [];
}

export function toContactItems(value: unknown): Array<string | ContactDetailItem> {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.filter((item): item is string | ContactDetailItem => {
      return typeof item === 'string' || (typeof item === 'object' && item !== null);
    });
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return toContactItems(parsed);
        if (parsed && typeof parsed === 'object') return [parsed as ContactDetailItem];
      } catch {
        // fall through
      }
    }
    return [trimmed];
  }
  if (typeof value === 'object') {
    return [value as ContactDetailItem];
  }
  return [];
}

export function formatInitials(name: string | null | undefined, email?: string | null): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function sortEmailsByPriority(emails: EmailWithAnalysis[]): EmailWithAnalysis[] {
  return [...emails].sort((a, b) => {
    const scoreA = a.analysis?.priorityScore ?? -1;
    const scoreB = b.analysis?.priorityScore ?? -1;
    if (scoreB !== scoreA) return scoreB - scoreA;
    const timeA = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
    const timeB = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;
    return timeB - timeA;
  });
}

export function getDisplayDateItem(item: string | ExtractedDateItem): { dateText: string; contextText: string } {
  if (typeof item === 'string') {
    return { dateText: item, contextText: '' };
  }
  const dateText = item.date || '';
  const contextText = item.context || item.description || item.title || item.label || '';
  return {
    dateText: dateText || contextText || 'Date noted',
    contextText: dateText ? contextText : '',
  };
}
