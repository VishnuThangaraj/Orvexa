import React, { useState } from "react";
import {
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
} from "lucide-react";
import { UserAvatar } from "@/common/components/UserAvatar";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import type { UserRole } from "@/modules/auth/types";
import { useAdminMembers } from "../hooks/use-admin.hooks";
import type { AdminMember } from "../types/admin.types";
import { formatDateTime } from "../utils/admin.utils";
import { EditMemberModal } from "./EditMemberModal";
import { ResetPasswordModal } from "./ResetPasswordModal";
import {
  ConfirmMemberActionModal,
  type MemberActionType,
} from "./ConfirmMemberActionModal";
import { AdminSelect } from "./AdminSelect";

interface AdminMembersTabProps {
  onOpenCreateMember: () => void;
  onNotify: (message: string) => void;
}

export const AdminMembersTab: React.FC<AdminMembersTabProps> = ({
  onOpenCreateMember,
  onNotify,
}) => {
  const currentUser = useAuthStore((s) => s.user);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [lockedFilter, setLockedFilter] = useState<
    "ALL" | "LOCKED" | "UNLOCKED"
  >("ALL");

  const [editingMember, setEditingMember] = useState<AdminMember | null>(null);
  const [resettingMember, setResettingMember] = useState<AdminMember | null>(
    null,
  );
  const [confirmAction, setConfirmAction] = useState<{
    member: AdminMember;
    action: MemberActionType;
  } | null>(null);

  const { data, isLoading, isError } = useAdminMembers({
    page,
    limit: 15,
    search: search.trim() || undefined,
    role: roleFilter,
    status: statusFilter,
    locked: lockedFilter,
  });

  const members = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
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
              placeholder="Search name, @username, or email..."
              className="w-full rounded-xl border border-[#e1e3e1] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#282a2c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
            />
          </div>

          <AdminSelect
            ariaLabel="Filter by role"
            value={roleFilter}
            onChange={(val) => {
              setRoleFilter(val);
              setPage(1);
            }}
            options={[
              { value: "ALL", label: "All Roles" },
              { value: "ADMIN", label: "Admins" },
              { value: "MEMBER", label: "Members" },
            ]}
          />

          <AdminSelect
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { value: "ALL", label: "All Status" },
              { value: "ACTIVE", label: "Active" },
              { value: "INACTIVE", label: "Inactive" },
            ]}
          />

          <AdminSelect
            ariaLabel="Filter by lock state"
            value={lockedFilter}
            onChange={(val) => {
              setLockedFilter(val);
              setPage(1);
            }}
            options={[
              { value: "ALL", label: "All Lock States" },
              { value: "LOCKED", label: "Locked" },
              { value: "UNLOCKED", label: "Unlocked" },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={onOpenCreateMember}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#062e6f] text-sm font-medium shrink-0 cursor-pointer transition-colors"
        >
          <Plus size={16} />
          Add Member
        </button>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-14 text-sm text-[#444746] dark:text-[#c4c7c5] gap-2.5">
            <Loader2
              size={18}
              className="animate-spin text-[#0b57d0] dark:text-[#a8c7fa]"
            />
            <span>Loading members...</span>
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-red-600 dark:text-red-400">
            Failed to load members.
          </div>
        ) : members.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#444746] dark:text-[#c4c7c5]">
            No members match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e0e3e7] dark:border-[#3c4043] text-[11px] uppercase tracking-wider text-[#444746] dark:text-[#c4c7c5] bg-[#f8fafd] dark:bg-[#131314]/50">
                  <th className="py-3 px-4 font-medium">Member</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Sessions</th>
                  <th className="py-3 px-4 font-medium">Last Login</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e3e7] dark:divide-[#3c4043] text-sm">
                {members.map((member) => {
                  const isSelf = currentUser?.id === member.id;
                  return (
                    <tr
                      key={member.id}
                      className="hover:bg-[#f8fafd] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[210px]">
                          <UserAvatar
                            src={member.profileImageUrl}
                            name={member.fullName}
                            username={member.username}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate flex items-center gap-1.5">
                              <span>{member.fullName}</span>
                              {isSelf && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#e8f0fe] dark:bg-[#004a77] text-[#0b57d0] dark:text-[#c2e7ff]">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#444746] dark:text-[#c4c7c5] truncate">
                              @{member.username} · {member.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            member.role === "ADMIN"
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                              : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-[#c4c7c5]"
                          }`}
                        >
                          {member.role === "ADMIN" && <Shield size={11} />}
                          {member.role}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              member.isActive
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                            }`}
                          >
                            {member.isActive ? "Active" : "Inactive"}
                          </span>
                          {member.isLocked && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                              <Lock size={11} />
                              Locked
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5]">
                        {member.activeSessionsCount} active
                      </td>

                      <td className="py-3 px-4 text-xs text-[#444746] dark:text-[#c4c7c5] whitespace-nowrap">
                        {formatDateTime(member.lastLoginAt)}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Edit member"
                            onClick={() => setEditingMember(member)}
                            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            title="Reset password"
                            onClick={() => setResettingMember(member)}
                            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5]"
                          >
                            <KeyRound size={15} />
                          </button>

                          {member.isLocked && (
                            <button
                              type="button"
                              title="Unlock account"
                              onClick={() =>
                                setConfirmAction({ member, action: "unlock" })
                              }
                              className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-600 dark:text-amber-400"
                            >
                              <Unlock size={15} />
                            </button>
                          )}

                          {member.activeSessionsCount > 0 && (
                            <button
                              type="button"
                              title="Revoke all sessions"
                              onClick={() =>
                                setConfirmAction({
                                  member,
                                  action: "revoke-sessions",
                                })
                              }
                              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5]"
                            >
                              <LogOut size={15} />
                            </button>
                          )}

                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                title={
                                  member.isActive
                                    ? "Deactivate member"
                                    : "Reactivate member"
                                }
                                onClick={() =>
                                  setConfirmAction({
                                    member,
                                    action: member.isActive
                                      ? "deactivate"
                                      : "reactivate",
                                  })
                                }
                                className={`p-1.5 rounded-lg ${
                                  member.isActive
                                    ? "hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                                    : "hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                                }`}
                              >
                                {member.isActive ? (
                                  <UserX size={15} />
                                ) : (
                                  <UserCheck size={15} />
                                )}
                              </button>

                              <button
                                type="button"
                                title="Delete permanently"
                                onClick={() =>
                                  setConfirmAction({ member, action: "delete" })
                                }
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#e0e3e7] dark:border-[#3c4043] text-xs text-[#444746] dark:text-[#c4c7c5]">
            <span>
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} members)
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

      {/* Modals */}
      {editingMember && (
        <EditMemberModal
          member={editingMember}
          isSelf={currentUser?.id === editingMember.id}
          onClose={() => setEditingMember(null)}
          onSuccess={onNotify}
        />
      )}

      {resettingMember && (
        <ResetPasswordModal
          member={resettingMember}
          onClose={() => setResettingMember(null)}
          onSuccess={onNotify}
        />
      )}

      {confirmAction && (
        <ConfirmMemberActionModal
          member={confirmAction.member}
          action={confirmAction.action}
          onClose={() => setConfirmAction(null)}
          onSuccess={onNotify}
        />
      )}
    </div>
  );
};
