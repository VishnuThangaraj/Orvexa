import type { UserRole } from "../../generated/prisma/client.js";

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

export interface ListMembersQuery {
  page: number;
  limit: number;
  search?: string;
  role: "ALL" | UserRole;
  status: "ALL" | "ACTIVE" | "INACTIVE";
  locked: "ALL" | "LOCKED" | "UNLOCKED";
}

export interface AdminMemberDto {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string | null;
  dob: Date | null;
  gender: string | null;
  address: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  profileImageUrl: string | null;
  isLocked: boolean;
  lockedUntil: Date | null;
  failedLoginAttempts: number;
  activeSessionsCount: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateMemberInput {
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

export interface UpdateMemberInput {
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

export interface ListSessionsQuery {
  page: number;
  limit: number;
  userId?: string;
  status: "ACTIVE" | "REVOKED" | "EXPIRED" | "ALL";
  search?: string;
}

export interface AdminSessionDto {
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
  lastUsedAt: Date | null;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
}

export interface ListAuditLogsQuery {
  page: number;
  limit: number;
  userId?: string;
  action?: string;
  entityType?: string;
  statusCode?: number;
  from?: string;
  to?: string;
  search?: string;
}

export interface AdminAuditLogDto {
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
  details: unknown;
  createdAt: Date;
}

export interface StorageOverviewQuery {
  page: number;
  limit: number;
  resourceType: "ALL" | "IMAGE" | "VIDEO" | "RAW";
  uploadedBy?: string;
  search?: string;
  sortBy: "bytes" | "createdAt";
}

export interface AdminStorageOverviewDto {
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
    createdAt: Date;
    uploader: {
      id: string;
      fullName: string;
      username: string;
      email: string;
    } | null;
  }>;
}

