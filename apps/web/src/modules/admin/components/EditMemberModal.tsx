import React, { useState } from "react";
import { X } from "lucide-react";
import type { UserRole } from "@/modules/auth/types";
import { useUpdateMember } from "../hooks/use-admin.hooks";
import type { AdminMember } from "../types/admin.types";
import { getApiErrorMessage } from "../utils/admin.utils";
import { AdminSelect } from "./AdminSelect";

interface EditMemberModalProps {
  member: AdminMember;
  isSelf: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const EditMemberModal: React.FC<EditMemberModalProps> = ({
  member,
  isSelf,
  onClose,
  onSuccess,
}) => {
  const updateMember = useUpdateMember();

  const [fullName, setFullName] = useState(member.fullName);
  const [username, setUsername] = useState(member.username);
  const [email, setEmail] = useState(member.email);
  const [phone, setPhone] = useState(member.phone ?? "");
  const [gender, setGender] = useState(member.gender ?? "");
  const [address, setAddress] = useState(member.address ?? "");
  const [role, setRole] = useState<UserRole>(member.role);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await updateMember.mutateAsync({
        id: member.id,
        payload: {
          fullName: fullName.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || null,
          gender: gender.trim() || null,
          address: address.trim() || null,
          ...(isSelf ? {} : { role }),
        },
      });
      onSuccess(`Updated @${username.trim().toLowerCase()}`);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update member"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#3c4043] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e0e3e7] dark:border-[#3c4043]">
          <div>
            <h2 className="text-lg font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              Edit Member
            </h2>
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
              @{member.username}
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
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Role
              </label>
              <AdminSelect
                fullWidth
                ariaLabel="Member role"
                value={role}
                disabled={isSelf}
                onChange={(val) => setRole(val as UserRole)}
                options={[
                  { value: "MEMBER", label: "Member" },
                  { value: "ADMIN", label: "Administrator" },
                ]}
              />
              {isSelf && (
                <p className="mt-1 text-[11px] text-[#444746] dark:text-[#c4c7c5]">
                  You cannot change your own admin role.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
                Gender
              </label>
              <input
                type="text"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-[#c4c7c5] dark:border-[#444746] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
            />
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
              disabled={updateMember.isPending}
              className="px-5 py-2 rounded-full text-sm font-medium bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#062e6f] disabled:opacity-60"
            >
              {updateMember.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
