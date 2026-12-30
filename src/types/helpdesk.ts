export type UserRole = 'customer' | 'engineer';
export type AppLanguage = 'en' | 'ar';
export type TicketStatus = 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketCategory = 'hardware' | 'software' | 'network' | 'access' | 'email' | 'other';
export type HistoryAction =
  | 'created'
  | 'status_changed'
  | 'feedback_added'
  | 'resolution_updated'
  | 'assigned'
  | 'reopened';
export type NotificationType = 'status_change' | 'feedback_added' | 'resolved' | 'assigned';

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  language: AppLanguage;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  department?: string;
  phone?: string;
  updatedAt?: unknown;
}

export interface EngineerRecord {
  uid: string;
  displayName: string;
  specialty: string;
  active: boolean;
  addedAt?: unknown;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName: string;
  assignedEngineerId: string;
  assignedEngineerName: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  attachmentUrls: string[];
  resolutionNotes: string;
  latestFeedback: string;
  feedbackCount: number;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface TicketFeedback {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  isInternal: boolean;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface TicketHistory {
  id: string;
  ticketId: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: HistoryAction;
  previousValue: string;
  newValue: string;
  summary: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface UserNotification {
  id: string;
  userId: string;
  ticketId: string;
  ticketNumber: string;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export const FIELD_LIMITS = {
  displayNameMax: 100,
  titleMin: 3,
  titleMax: 140,
  descriptionMin: 5,
  descriptionMax: 4000,
  feedbackMin: 1,
  feedbackMax: 2000,
  resolutionMax: 2000,
  latestFeedbackMax: 1000,
  summaryMax: 500,
  maxAttachments: 5,
  notificationTitleMax: 160,
  notificationBodyMax: 400,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
export const TICKET_STATUSES: TicketStatus[] = ['open', 'in_progress', 'pending', 'resolved', 'closed'];
export const TICKET_PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];
export const TICKET_CATEGORIES: TicketCategory[] = ['hardware', 'software', 'network', 'access', 'email', 'other'];
