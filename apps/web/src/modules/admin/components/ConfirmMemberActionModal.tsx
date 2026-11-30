import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import type { AdminMember } from "../types/admin.types";
import {
  useDeleteMember,
  useRevokeUserSessions,
  useUnlockMember,
  useUpdateMemberStatus,
} from "../hooks/use-admin.hooks";
import { getApiErrorMessage } from "../utils/admin.utils";

export type MemberActionType =
  | "deactivate"
  | "reactivate"
  | "unlock"
  | "revoke-sessions"
  | "delete";

interface ConfirmMemberActionModalProps {
  member: AdminMember;
  action: MemberActionType;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const ConfirmMemberActionModal: React.FC<
  ConfirmMemberActionModalProps
> = ({ member, action, onClose, onSuccess }) => {
  const updateStatus = useUpdateMemberStatus();
  const unlockMember = useUnlockMember();
  const revokeUserSessions = useRevokeUserSessions();
  const deleteMember = useDeleteMember();

  const [confirmUsername, setConfirmUsername] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isPending =
    updateStatus.isPending ||
    unlockMember.isPending ||
    revokeUserSessions.isPending ||
    deleteMember.isPending;

  const isDelete = action === "delete";
  const canConfirm = !isDelete || confirmUsername.trim() === member.username;

  const config: Record<
    MemberActionType,
    { title: string; description: string; cta: string; danger: boolean }
  > = {
    deactivate: {
      title: "Deactivate Member",
      description: `Deactivating @${member.username} will immediately revoke their active sessions and block future logins. Their workspace data is preserved.`,
      cta: "Deactivate",
      danger: true,
    },
    reactivate: {
      title: "Reactivate Member",
      description: `Reactivating @${member.username} will allow them to sign in to Orvexa again.`,
      cta: "Reactivate",
      danger: false,
    },
    unlock: {
      title: "Unlock Account",
      description: `Clear failed login attempts (${member.failedLoginAttempts}) and lift the temporary lockout for @${member.username}.`,
      cta: "Unlock Account",
      danger: false,
    },
    "revoke-sessions": {
      title: "Revoke All Sessions",
      description: `Force sign-out across all devices for @${member.username} (${member.activeSessionsCount} active session(s)).`,
      cta: "Revoke All",
      danger: true,
    },
    delete: {
      title: "Permanently Delete Member",
      description: `This will permanently delete @${member.username} and cascade-remove their credentials, sessions, and owned workspace records. This action cannot be undone.`,
      cta: "Delete Permanently",
      danger: true,
    },
  };

  const current = config[action];

  const handleConfirm = async () => {
    setError(null);
    try {
      if (action === "deactivate") {
        await updateStatus.mutateAsync({ id: member.id, isActive: false });
        onSuccess(`Deactivated @${member.username}`);
      } else if (action === "reactivate") {
        await updateStatus.mutateAsync({ id: member.id, isActive: true });
        onSuccess(`Reactivated @${member.username}`);
      } else if (action === "unlock") {
        await unlockMember.mutateAsync(member.id);
        onSuccess(`Unlocked @${member.username}`);
      } else if (action === "revoke-sessions") {
        const res = await revokeUserSessions.mutateAsync(member.id);
        onSuccess(
          `Revoked ${res.sessionsRevoked} session(s) for @${member.username}`,
        );
      } else if (action === "delete") {
        await deleteMember.mutateAsync(member.id);
        onSuccess(`Deleted @${member.username}`);
      }
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Action failed"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#3c4043] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e0e3e7] dark:border-[#3c4043]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              size={18}
              className={
                current.danger
                  ? "text-red-600 dark:text-red-400"
                  : "text-[#0b57d0] dark:text-[#a8c7fa]"
              }
            />
            <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              {current.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <p className="text-sm text-[#444746] dark:text-[#c4c7c5] leading-relaxed">
            {current.description}
          </p>

          {isDelete && (
            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Type <span className="font-semibold">{member.username}</span> to
                confirm
              </label>
              <input
                type="text"
                value={confirmUsername}
                onChange={(e) => setConfirmUsername(e.target.value)}
                placeholder={member.username}
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-red-500"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#e0e3e7] dark:border-[#3c4043]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canConfirm || isPending}
              onClick={handleConfirm}
              className={`px-5 py-2 rounded-full text-sm font-medium disabled:opacity-50 ${
                current.danger
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#062e6f]"
              }`}
            >
              {isPending ? "Processing..." : current.cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
