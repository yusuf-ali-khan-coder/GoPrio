export type PriorityLabel = 'Critical' | 'High' | 'Medium' | 'Low';

export type ThemeMode = 'dark' | 'light';

export interface EmailRow {
  id: string;
  user_id?: string | null;
  gmail_message_id?: string | null;
  thread_id?: string | null;
  sender_name?: string | null;
  sender_email?: string | null;
  subject?: string | null;
  body_text?: string | null;
  received_at?: string | null;
  source_provider?: string | null;
  status?: string | null;
  created_at?: string | null;
}

export interface ExtractedDateItem {
  date?: string;
  label?: string;
  context?: string;
  description?: string;
  title?: string;
}

export interface ContactDetailItem {
  type?: string;
  label?: string;
  value?: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface EmailAnalysisRow {
  id?: string;
  email_id: string;
  user_id?: string | null;
  category?: string | null;
  summary?: string | null;
  organization?: string | null;
  deadline?: string | null;
  general_urgency?: string | null;
  goal_relevance_score?: number | null;
  urgency_score?: number | null;
  action_importance_score?: number | null;
  interest_match_score?: number | null;
  priority_score?: number | null;
  priority_label?: string | null;
  relevant_to_user_goals?: boolean | null;
  action_required?: boolean | null;
  personalization_explanation?: string | null;
  priority_explanation?: string | null;
  recommended_action?: string | null;
  important_dates?: unknown;
  matched_goals?: unknown;
  matched_interests?: unknown;
  raw_analysis?: unknown;
  extracted_names?: unknown;
  extracted_organizations?: unknown;
  extracted_dates?: unknown;
  reference_numbers?: unknown;
  requested_actions?: unknown;
  extracted_contact_details?: unknown;
  recommended_department?: string | null;
  department_reason?: string | null;
  routing_confidence?: number | null;
  suggested_owner?: string | null;
  next_step?: string | null;
  requires_human_review?: boolean | null;
  conversation_summary?: string | null;
  related_thread_id?: string | null;
  conversation_context?: string | null;
  relationship_type?: string | null;
  relationship_explanation?: string | null;
  related_email_ids?: unknown;
  possible_related_email_ids?: unknown;
  created_at?: string | null;
}

export interface NormalizedAnalysis {
  category: string | null;
  summary: string | null;
  organization: string | null;
  deadline: string | null;
  generalUrgency: string | null;
  goalRelevanceScore: number | null;
  urgencyScore: number | null;
  actionImportanceScore: number | null;
  interestMatchScore: number | null;
  priorityScore: number | null;
  priorityLabel: PriorityLabel | null;
  relevantToUserGoals: boolean;
  actionRequired: boolean;
  personalizationExplanation: string | null;
  priorityExplanation: string | null;
  recommendedAction: string | null;
  importantDates: Array<string | ExtractedDateItem>;
  matchedGoals: string[];
  matchedInterests: string[];
  extractedNames: string[];
  extractedOrganizations: string[];
  extractedDates: Array<string | ExtractedDateItem>;
  referenceNumbers: string[];
  requestedActions: string[];
  extractedContactDetails: Array<string | ContactDetailItem>;
  recommendedDepartment: string | null;
  departmentReason: string | null;
  routingConfidence: number | null;
  suggestedOwner: string | null;
  nextStep: string | null;
  requiresHumanReview: boolean;
  conversationSummary: string | null;
  relatedThreadId: string | null;
  conversationContext: string | null;
  relationshipType: string | null;
  relationshipExplanation: string | null;
  relatedEmailIds: string[];
  possibleRelatedEmailIds: string[];
  createdAt: string | null;
}

export interface EmailWithAnalysis {
  id: string;
  userId: string | null;
  gmailMessageId: string | null;
  threadId: string | null;
  senderName: string;
  senderEmail: string;
  subject: string;
  bodyText: string;
  receivedAt: string | null;
  sourceProvider: string | null;
  status: string | null;
  analysis: NormalizedAnalysis | null;
}

export interface UserProfile {
  fullName: string;
  currentRole: string;
  background: string;
  careerGoal: string;
  interests: string[];
  skillsLearning: string[];
  currentObjectives: string[];
  preferredOpportunities: string[];
  onboardingCompleted: boolean;
  updatedAt?: string | null;
}

export interface NotificationPreferences {
  criticalAlerts: boolean;
  highPriorityAlerts: boolean;
  deadlineReminders: boolean;
  humanReviewAlerts: boolean;
  weeklyDigest: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

export interface DashboardMetrics {
  totalEmails: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  unanalyzedCount: number;
  actionRequiredCount: number;
  goalRelevantCount: number;
  pendingHumanReviewCount: number;
}
