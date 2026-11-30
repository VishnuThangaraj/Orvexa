import type {
  CloudinaryDeliveryType,
  CloudinaryResourceType,
  MailRecipientType,
} from "../../generated/prisma/enums.js";

export type { MailRecipientType, CloudinaryResourceType, CloudinaryDeliveryType };

export interface RawAttachmentMetadata {
  assetId?: string | number | bigint;
  publicId?: string;
  cloudinaryAssetId?: string;
  resourceType?: CloudinaryResourceType;
  deliveryType?: CloudinaryDeliveryType;
  format?: string;
  originalFilename?: string;
  mimeType?: string;
  bytes?: number | string | bigint;
  secureUrl?: string;
  width?: number;
  height?: number;
}

export type AttachmentInput = string | number | bigint | RawAttachmentMetadata;

export interface SendMailDTO {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject?: string;
  body?: string;
  parentMessageId?: string | number | bigint;
  attachmentIds?: Array<string | number | bigint>;
  attachments?: AttachmentInput[];
  draftId?: string | number | bigint;
}

export interface SendMailServiceParams {
  senderId: bigint;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body?: string;
  parentMessageId?: bigint | null;
  attachmentIds?: bigint[];
  attachments?: AttachmentInput[];
  draftId?: bigint | null;
}

export interface ResolvedUserRecipient {
  userId: bigint;
  fullName: string;
  username: string;
  email: string;
  recipientType: MailRecipientType;
}

export interface CreateMailRecordData {
  senderId: bigint;
  threadId?: bigint | null;
  parentMessageId?: bigint | null;
  subject: string;
  body: string;
  recipients: Array<{
    userId: bigint;
    recipientType: MailRecipientType;
  }>;
  assetIds?: bigint[];
  draftId?: bigint | null;
}

export interface CreateAssetData {
  publicId: string;
  cloudinaryAssetId?: string | null;
  resourceType: CloudinaryResourceType;
  deliveryType?: CloudinaryDeliveryType;
  version?: number | null;
  format?: string | null;
  originalFilename: string;
  mimeType: string;
  bytes: bigint;
  secureUrl?: string | null;
  width?: number | null;
  height?: number | null;
  uploadedBy?: bigint | null;
}

export interface UploadedAssetDTO {
  assetId: string;
  publicId: string;
  originalFilename: string;
  mimeType: string;
  bytes: string;
  secureUrl: string | null;
  resourceType: CloudinaryResourceType;
  format: string | null;
}

export interface UploadAttachmentResponse {
  assetId?: string;
  assets: UploadedAssetDTO[];
}

export interface FetchInboxOptions {
  page?: number;
  limit?: number;
  search?: string;
  isRead?: boolean;
  isStarred?: boolean;
}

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
  resourceType: CloudinaryResourceType;
  format: string | null;
  secureUrl: string | null;
}

export interface MailLabelSummary {
  id: string;
  name: string;
  color: string | null;
}

export interface MailLabelWithCounts extends MailLabelSummary {
  createdAt: Date;
  unreadCount: number;
  totalCount: number;
}

export interface CreateLabelInputData {
  name: string;
  color?: string | null;
}

export interface UpdateLabelInputData {
  name?: string;
  color?: string | null;
}

export interface BatchUpdateLabelsData {
  messageIds: bigint[];
  addLabelIds?: bigint[];
  removeLabelIds?: bigint[];
  applyToThread?: boolean;
}

export interface ThreadLabelsUpdateData {
  addLabelIds?: bigint[];
  removeLabelIds?: bigint[];
}

export interface FormattedInboxMessage {
  id: string;
  threadId: string | null;
  parentMessageId: string | null;
  subject: string;
  body: string;
  snippet: string;
  sentAt: Date;
  sender: {
    id: string;
    fullName: string;
    username: string;
    email: string;
  };
  recipients: FormattedInboxRecipient[];
  isRead: boolean;
  readAt: Date | null;
  isStarred: boolean;
  hasAttachments: boolean;
  attachments: FormattedInboxAttachment[];
  labels: MailLabelSummary[];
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

