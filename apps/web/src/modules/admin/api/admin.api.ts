import api from "@/common/service/api";
import type { ApiResponse, UserRole } from "@/modules/auth/types";
import type {
  AdminAuditLog,
  AdminMember,
  AdminOverviewStats,
  AdminSession,
  AdminStorageOverview,
  CreateMemberPayload,
  ListAuditLogsParams,
  ListMembersParams,
  ListSessionsParams,
  PaginatedResult,
  StorageOverviewParams,
  UpdateMemberPayload,
} from "../types/admin.types";

export const adminApi = {
  getOverview: async (): Promise<AdminOverviewStats> => {
    const res = await api.get<ApiResponse<AdminOverviewStats>>(
      "/admin/overview",
    );
    return res.data.data;
  },

  listMembers: async (
    params: ListMembersParams,
  ): Promise<PaginatedResult<AdminMember>> => {
    const res = await api.get<ApiResponse<PaginatedResult<AdminMember>>>(
      "/admin/members",
      { params },
    );
    return res.data.data;
  },

  getMemberById: async (id: string): Promise<AdminMember> => {
    const res = await api.get<ApiResponse<AdminMember>>(
      `/admin/members/${id}`,
    );
    return res.data.data;
  },

  createMember: async (payload: CreateMemberPayload): Promise<AdminMember> => {
    const res = await api.post<ApiResponse<AdminMember>>(
      "/admin/members",
      payload,
    );
    return res.data.data;
  },

  updateMember: async (
    id: string,
    payload: UpdateMemberPayload,
  ): Promise<AdminMember> => {
    const res = await api.patch<ApiResponse<AdminMember>>(
      `/admin/members/${id}`,
      payload,
    );
    return res.data.data;
  },

  updateMemberRole: async (id: string, role: UserRole): Promise<AdminMember> => {
    const res = await api.patch<ApiResponse<AdminMember>>(
      `/admin/members/${id}/role`,
      { role },
    );
    return res.data.data;
  },

  updateMemberStatus: async (
    id: string,
    isActive: boolean,
  ): Promise<AdminMember> => {
    const res = await api.patch<ApiResponse<AdminMember>>(
      `/admin/members/${id}/status`,
      { isActive },
    );
    return res.data.data;
  },

  deleteMember: async (id: string): Promise<void> => {
    await api.delete(`/admin/members/${id}`);
  },

  unlockMember: async (id: string): Promise<AdminMember> => {
    const res = await api.post<ApiResponse<AdminMember>>(
      `/admin/members/${id}/unlock`,
    );
    return res.data.data;
  },

  resetMemberPassword: async (
    id: string,
    newPassword: string,
  ): Promise<{ sessionsRevoked: number }> => {
    const res = await api.post<ApiResponse<{ sessionsRevoked: number }>>(
      `/admin/members/${id}/reset-password`,
      { newPassword },
    );
    return res.data.data;
  },

  listSessions: async (
    params: ListSessionsParams,
  ): Promise<PaginatedResult<AdminSession>> => {
    const res = await api.get<ApiResponse<PaginatedResult<AdminSession>>>(
      "/admin/sessions",
      { params },
    );
    return res.data.data;
  },

  revokeSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/admin/sessions/${sessionId}`);
  },

  revokeUserSessions: async (
    userId: string,
  ): Promise<{ sessionsRevoked: number }> => {
    const res = await api.delete<ApiResponse<{ sessionsRevoked: number }>>(
      `/admin/members/${userId}/sessions`,
    );
    return res.data.data;
  },

  listAuditLogs: async (
    params: ListAuditLogsParams,
  ): Promise<PaginatedResult<AdminAuditLog>> => {
    const res = await api.get<ApiResponse<PaginatedResult<AdminAuditLog>>>(
      "/admin/audit-logs",
      { params },
    );
    return res.data.data;
  },

  getStorageOverview: async (
    params: StorageOverviewParams,
  ): Promise<AdminStorageOverview> => {
    const res = await api.get<ApiResponse<AdminStorageOverview>>(
      "/admin/storage",
      { params },
    );
    return res.data.data;
  },
};
