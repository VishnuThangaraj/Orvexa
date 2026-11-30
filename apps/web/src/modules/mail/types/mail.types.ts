export type MailRecipientType = "TO" | "CC" | "BCC";

export interface FormattedInboxRecipient {
  recipientType: MailRecipientType;
  user: {
    id: string;
    fullName: string;
    username: string;
    email: string;
  };
}

export interface FormattedInboxAttachment {
  id: string;
  originalFilename: string;
  mimeType: string;
  bytes: string;
  resourceType: string;
  format: string | null;
  secureUrl: string | null;
}

export interface MailLabelSummary {
  id: string;
  name: string;
  color: string | null;
}

export interface MailLabelWithCounts extends MailLabelSummary {
  createdAt: string;
  unreadCount: number;
  totalCount: number;
}

export interface CreateLabelPayload {
  name: string;
  color?: string | null;
}

export interface UpdateLabelPayload {
  name?: string;
  color?: string | null;
}

export interface BatchUpdateLabelsPayload {
  messageIds: string[];
  addLabelIds?: string[];
  removeLabelIds?: string[];
  applyToThread?: boolean;
}

export interface BatchUpdateLabelsResult {
  targetMessageCount: number;
  added: number;
  removed: number;
}

export interface UpdateThreadLabelsPayload {
  addLabelIds?: string[];
  removeLabelIds?: string[];
}

export interface UpdateThreadLabelsResult {
  threadId: string;
  added: number;
  removed: number;
  labels: MailLabelSummary[];
}

export interface FormattedInboxMessage {
  id: string;
  threadId: string | null;
  parentMessageId: string | null;
  subject: string;
  body: string;
  snippet: string;
  sentAt: string;
  sender: {
    id: string;
    fullName: string;
    username: string;
    email: string;
  };
  recipients: FormattedInboxRecipient[];
  isRead: boolean;
  readAt: string | null;
  isStarred: boolean;
  hasAttachments: boolean;
  attachments: FormattedInboxAttachment[];
  labels?: MailLabelSummary[];
}

export interface InboxPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface FetchInboxResult {
  messages: FormattedInboxMessage[];
  pagination: InboxPagination;
}

export interface FetchInboxOptions {
  page?: number;
  limit?: number;
  search?: string;
  isRead?: boolean;
  isStarred?: boolean;
}

export type FetchMailOptions = FetchInboxOptions;
export type FetchMailResult = FetchInboxResult;

export interface MailCountsResult {
  inboxUnread: number;
  drafts: number;
  trash: number;
  starred: number;
  snoozed: number;
  sent: number;
}

export interface MessageStateUpdate {
  isRead?: boolean;
  isStarred?: boolean;
  isArchived?: boolean;
  isTrashed?: boolean;
}

export interface FormattedThreadMessage extends FormattedInboxMessage {
  isArchived: boolean;
  isTrashed: boolean;
}

export interface FetchThreadResult {
  threadId: string;
  subject: string;
  messageCount: number;
  messages: FormattedThreadMessage[];
}

export interface UploadAttachmentAsset {
  assetId: string;
  publicId?: string;
  originalFilename?: string;
  mimeType?: string;
  bytes?: string | number;
  secureUrl?: string;
}

export interface UploadAttachmentResponse {
  assetId?: string;
  assets?: UploadAttachmentAsset[];
}

export interface SendReplyPayload {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  body: string;
  parentMessageId?: string;
  attachmentIds?: string[];
}

