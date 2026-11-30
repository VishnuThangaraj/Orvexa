import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserRole } from "@/modules/auth/types";
import { adminApi } from "../api/admin.api";
import type {
  CreateMemberPayload,
  ListAuditLogsParams,
  ListMembersParams,
  ListSessionsParams,
  StorageOverviewParams,
  UpdateMemberPayload,
} from "../types/admin.types";

export const adminKeys = {
  all: ["admin"] as const,
  overview: () => [...adminKeys.all, "overview"] as const,
  members: (params: ListMembersParams) =>
    [...adminKeys.all, "members", params] as const,
  sessions: (params: ListSessionsParams) =>
    [...adminKeys.all, "sessions", params] as const,
  auditLogs: (params: ListAuditLogsParams) =>
    [...adminKeys.all, "audit-logs", params] as const,
  storage: (params: StorageOverviewParams) =>
    [...adminKeys.all, "storage", params] as const,
};

export const useAdminOverview = () =>
  useQuery({
    queryKey: adminKeys.overview(),
    queryFn: adminApi.getOverview,
  });

export const useAdminMembers = (params: ListMembersParams) =>
  useQuery({
    queryKey: adminKeys.members(params),
    queryFn: () => adminApi.listMembers(params),
  });

export const useAdminSessions = (params: ListSessionsParams) =>
  useQuery({
    queryKey: adminKeys.sessions(params),
    queryFn: () => adminApi.listSessions(params),
  });

export const useAdminAuditLogs = (params: ListAuditLogsParams) =>
  useQuery({
    queryKey: adminKeys.auditLogs(params),
    queryFn: () => adminApi.listAuditLogs(params),
  });

export const useAdminStorage = (params: StorageOverviewParams) =>
  useQuery({
    queryKey: adminKeys.storage(params),
    queryFn: () => adminApi.getStorageOverview(params),
  });

export const useCreateMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemberPayload) =>
      adminApi.createMember(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useUpdateMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateMemberPayload;
    }) => adminApi.updateMember(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      adminApi.updateMemberRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useUpdateMemberStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateMemberStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useDeleteMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useUnlockMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.unlockMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useResetMemberPassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      adminApi.resetMemberPassword(id, newPassword),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useRevokeSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => adminApi.revokeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useRevokeUserSessions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.revokeUserSessions(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};
