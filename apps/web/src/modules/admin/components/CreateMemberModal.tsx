import React, { useState } from "react";
import { Check, Copy, Eye, EyeOff, RefreshCw, X } from "lucide-react";
import { useCreateMember } from "../hooks/use-admin.hooks";
import {
  generateRandomPassword,
  getApiErrorMessage,
} from "../utils/admin.utils";
import type { UserRole } from "@/modules/auth/types";
import { AdminSelect } from "./AdminSelect";

interface CreateMemberModalProps {
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const CreateMemberModal: React.FC<CreateMemberModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const createMember = useCreateMember();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [role, setRole] = useState<UserRole>("MEMBER");
  const [isActive, setIsActive] = useState(true);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    const generated = generateRandomPassword(14);
    setPassword(generated);
    setShowPassword(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await createMember.mutateAsync({
        fullName: fullName.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password,
        role,
        isActive,
        phone: phone.trim() || null,
      });
      onSuccess(`Member @${username.trim().toLowerCase()} created`);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to create member"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#3c4043] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e0e3e7] dark:border-[#3c4043]">
          <div>
            <h2 className="text-lg font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              Add Workspace Member
            </h2>
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
              Create a new user account with an initial password.
            </p>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Username *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="jane.doe"
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@orvexa.app"
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 010 9999"
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5]">
                Initial Password *
              </label>
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:underline"
              >
                <RefreshCw size={12} />
                Generate strong password
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 pr-10 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#444746] dark:text-[#c4c7c5]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {password && (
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Role
              </label>
              <AdminSelect
                fullWidth
                ariaLabel="Member role"
                value={role}
                onChange={(val) => setRole(val as UserRole)}
                options={[
                  { value: "MEMBER", label: "Member" },
                  { value: "ADMIN", label: "Administrator" },
                ]}
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0b57d0]"
                />
                <span className="text-sm text-[#1f1f1f] dark:text-[#e3e3e3]">
                  Account active immediately
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#e0e3e7] dark:border-[#3c4043]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMember.isPending}
              className="px-5 py-2 rounded-full text-sm font-medium bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#062e6f] disabled:opacity-60"
            >
              {createMember.isPending ? "Creating..." : "Create Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
