import React, { useState } from "react";
import {
  Loader2,
  Lock,
  LogOut,
  Monitor,
  Search,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import {
  useAdminMembers,
  useAdminSessions,
  useRevokeSession,
  useUnlockMember,
} from "../hooks/use-admin.hooks";
import { formatDateTime, getApiErrorMessage } from "../utils/admin.utils";
import { AdminSelect } from "./AdminSelect";

interface AdminSecurityTabProps {
  onNotify: (message: string) => void;
}

export const AdminSecurityTab: React.FC<AdminSecurityTabProps> = ({
  onNotify,
}) => {
  const currentSessionId = useAuthStore((s) => s.sessionId);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<
    "ACTIVE" | "REVOKED" | "EXPIRED" | "ALL"
  >("ACTIVE");
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const lockedQuery = useAdminMembers({
    page: 1,
    limit: 20,
    locked: "LOCKED",
    role: "ALL",
    status: "ALL",
  });

  const sessionsQuery = useAdminSessions({
    page,
    limit: 20,
    status: statusFilter,
    search: search.trim() || undefined,
  });

  const unlockMember = useUnlockMember();
  const revokeSession = useRevokeSession();

  const lockedMembers = lockedQuery.data?.items ?? [];
  const sessions = sessionsQuery.data?.items ?? [];
  const pagination = sessionsQuery.data?.pagination;

  const handleUnlock = async (id: string, username: string) => {
    setActionError(null);
    try {
      await unlockMember.mutateAsync(id);
      onNotify(`Unlocked @${username}`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Failed to unlock account"));
    }
  };

  const handleRevokeSession = async (sessionId: string, username: string) => {
    setActionError(null);
    try {
      await revokeSession.mutateAsync(sessionId);
      onNotify(`Revoked session for @${username}`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Failed to revoke session"));
    }
  };

  return (
    <div className="space-y-6">
      {actionError && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 px-4 py-3 text-xs text-red-700 dark:text-red-300">
          {actionError}
        </div>
      )}

      {/* Locked Accounts Panel */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert
              size={18}
              className="text-amber-600 dark:text-amber-400"
            />
            <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              Locked Accounts
            </h2>
          </div>
          <span className="text-xs text-[#444746] dark:text-[#c4c7c5]">
            {lockedMembers.length} currently locked
          </span>
        </div>

        {lockedQuery.isLoading ? (
          <div className="flex items-center gap-2 py-4 text-xs text-[#444746] dark:text-[#c4c7c5]">
            <Loader2 size={14} className="animate-spin" />
            <span>Checking locked accounts...</span>
          </div>
        ) : lockedMembers.length === 0 ? (
          <p className="text-xs text-[#444746] dark:text-[#c4c7c5] py-2">
            No accounts are currently locked due to failed login attempts.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lockedMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                    <Lock size={13} className="text-amber-600 shrink-0" />
                    <span className="truncate">{member.fullName}</span>
                  </div>
                  <p className="text-xs text-[#444746] dark:text-[#c4c7c5] truncate">
                    @{member.username} · {member.failedLoginAttempts} failed
                    attempts · Until {formatDateTime(member.lockedUntil)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={unlockMember.isPending}
                  onClick={() => handleUnlock(member.id, member.username)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white shrink-0 disabled:opacity-50"
                >
                  <Unlock size={13} />
                  Unlock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sessions Toolbar */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444746] dark:text-[#c4c7c5]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search user, device, or IP..."
              className="w-full rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#282a2c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
            />
          </div>

          <AdminSelect
            ariaLabel="Filter by session status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { value: "ACTIVE", label: "Active Sessions" },
              { value: "REVOKED", label: "Revoked" },
              { value: "EXPIRED", label: "Expired" },
              { value: "ALL", label: "All Sessions" },
            ]}
          />
        </div>
      </div>

      {/* Sessions Table */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] overflow-hidden">
        {sessionsQuery.isLoading ? (
          <div className="flex items-center justify-center py-14 text-sm text-[#444746] dark:text-[#c4c7c5] gap-2.5">
            <Loader2
              size={18}
              className="animate-spin text-[#0b57d0] dark:text-[#a8c7fa]"
            />
            <span>Loading sessions...</span>
          </div>
        ) : sessionsQuery.isError ? (
          <div className="p-8 text-center text-sm text-red-600 dark:text-red-400">
            Failed to load sessions.
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#444746] dark:text-[#c4c7c5]">
            No sessions found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e0e3e7] dark:border-[#3c4043] text-[11px] uppercase tracking-wider text-[#444746] dark:text-[#c4c7c5] bg-[#f8fafd] dark:bg-[#131314]/50">
                  <th className="py-3 px-4 font-medium">User</th>
                  <th className="py-3 px-4 font-medium">Device & IP</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Last Used</th>
                  <th className="py-3 px-4 font-medium">Expires</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e3e7] dark:divide-[#3c4043] text-sm">
                {sessions.map((session) => {
                  const isCurrent =
                    currentSessionId !== null &&
                    String(currentSessionId) === session.id;
                  return (
                    <tr
                      key={session.id}
                      className="hover:bg-[#f8fafd] dark:hover:bg-white/[0.02]"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                          {session.user.fullName}
                        </div>
                        <div className="text-xs text-[#444746] dark:text-[#c4c7c5]">
                          @{session.user.username} · {session.user.role}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                          <Monitor size={13} />
                          <span>{session.deviceName || "Unknown device"}</span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#e8f0fe] dark:bg-[#004a77] text-[#0b57d0] dark:text-[#c2e7ff]">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#444746] dark:text-[#c4c7c5]">
                          {session.ipAddress || "No IP recorded"}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            session.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : session.status === "REVOKED"
                                ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                                : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-[#c4c7c5]"
                          }`}
                        >
                          {session.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5] whitespace-nowrap">
                        {formatDateTime(session.lastUsedAt || session.createdAt)}
                      </td>

                      <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5] whitespace-nowrap">
                        {formatDateTime(session.expiresAt)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {session.status === "ACTIVE" && (
                          <button
                            type="button"
                            disabled={revokeSession.isPending}
                            onClick={() =>
                              handleRevokeSession(
                                session.id,
                                session.user.username,
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
                          >
                            <LogOut size={13} />
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#e0e3e7] dark:border-[#3c4043] text-xs text-[#444746] dark:text-[#c4c7c5]">
            <span>
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} sessions)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-[#c4c7c5] dark:border-[#444746] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-[#c4c7c5] dark:border-[#444746] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
