import type { UserRole } from "@/modules/auth/types";

export type AdminTabId =
  | "overview"
  | "members"
  | "security"
  | "audit-logs"
  | "storage";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AdminOverviewStats {
  users: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
    members: number;
    locked: number;
  };
  storage: {
    totalBytes: number;
    totalAssets: number;
  };
  activity: {
    mailMessages: number;
    chatMessages: number;
    driveFiles: number;
    calendarEvents: number;
    meetings: number;
  };
}

export interface AdminMember {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string | null;
  dob: string | null;
  gender: string | null;
  address: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  profileImageUrl: string | null;
  isLocked: boolean;
  lockedUntil: string | null;
  failedLoginAttempts: number;
  activeSessionsCount: number;
}

export interface ListMembersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: "ALL" | UserRole;
  status?: "ALL" | "ACTIVE" | "INACTIVE";
  locked?: "ALL" | "LOCKED" | "UNLOCKED";
}

export interface CreateMemberPayload {
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  phone?: string | null;
  gender?: string | null;
  address?: string | null;
}

export interface UpdateMemberPayload {
  fullName?: string;
  username?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
  phone?: string | null;
  dob?: string | null;
  gender?: string | null;
  address?: string | null;
}

export interface AdminSession {
  id: string;
  userId: string;
  user: {
    id: string;
    fullName: string;
    username: string;
    email: string;
    role: UserRole;
  };
  deviceName: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  lastUsedAt: string | null;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
}

export interface ListSessionsParams {
  page?: number;
  limit?: number;
  userId?: string;
  status?: "ACTIVE" | "REVOKED" | "EXPIRED" | "ALL";
  search?: string;
}

export interface AdminAuditLog {
  id: string;
  userId: string | null;
  user: {
    id: string;
    fullName: string;
    username: string;
    email: string;
  } | null;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface ListAuditLogsParams {
  page?: number;
  limit?: number;
  userId?: string;
  action?: string;
  entityType?: string;
  statusCode?: number;
  from?: string;
  to?: string;
  search?: string;
}

export interface StorageOverviewParams {
  page?: number;
  limit?: number;
  resourceType?: "ALL" | "IMAGE" | "VIDEO" | "RAW";
  uploadedBy?: string;
  search?: string;
  sortBy?: "bytes" | "createdAt";
}

export interface AdminStorageOverview {
  summary: {
    totalBytes: number;
    totalAssets: number;
    byResourceType: Array<{
      resourceType: string;
      bytes: number;
      count: number;
    }>;
    byStorageBackend: Array<{
      storageBackend: string;
      bytes: number;
      count: number;
    }>;
  };
  topConsumers: Array<{
    userId: string;
    fullName: string;
    username: string;
    email: string;
    bytes: number;
    assetCount: number;
  }>;
  assets: PaginatedResult<{
    id: string;
    originalFilename: string;
    mimeType: string;
    resourceType: string;
    storageBackend: string;
    bytes: number;
    secureUrl: string | null;
    createdAt: string;
    uploader: {
      id: string;
      fullName: string;
      username: string;
      email: string;
    } | null;
  }>;
}
