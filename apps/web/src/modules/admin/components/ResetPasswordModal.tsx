import React, { useState } from "react";
import { Check, Copy, Eye, EyeOff, KeyRound, RefreshCw, X } from "lucide-react";
import { useResetMemberPassword } from "../hooks/use-admin.hooks";
import type { AdminMember } from "../types/admin.types";
import {
  generateRandomPassword,
  getApiErrorMessage,
} from "../utils/admin.utils";

interface ResetPasswordModalProps {
  member: AdminMember;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({
  member,
  onClose,
  onSuccess,
}) => {
  const resetPassword = useResetMemberPassword();
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    setNewPassword(generateRandomPassword(14));
    setShowPassword(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!newPassword) return;
    await navigator.clipboard.writeText(newPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const result = await resetPassword.mutateAsync({
        id: member.id,
        newPassword,
      });
      onSuccess(
        `Password reset for @${member.username} (${result.sessionsRevoked} session(s) revoked)`,
      );
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to reset password"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#3c4043] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e0e3e7] dark:border-[#3c4043]">
          <div className="flex items-center gap-2.5">
            <KeyRound size={18} className="text-[#0b57d0] dark:text-[#a8c7fa]" />
            <div>
              <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                Reset Password
              </h2>
              <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
                {member.fullName} (@{member.username})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
            Resetting the password will immediately revoke all active sessions
            and clear any login lockouts for this account.
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5]">
                New Password *
              </label>
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:underline"
              >
                <RefreshCw size={12} />
                Generate
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 pr-10 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#444746] dark:text-[#c4c7c5]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {newPassword && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#c4c7c5] dark:border-[#444746] px-3 py-2 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#e0e3e7] dark:border-[#3c4043]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetPassword.isPending}
              className="px-5 py-2 rounded-full text-sm font-medium bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#062e6f] disabled:opacity-60"
            >
              {resetPassword.isPending ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
