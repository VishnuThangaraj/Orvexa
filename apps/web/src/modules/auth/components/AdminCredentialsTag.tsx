import React, { useState } from "react";
import { Check, Copy, KeyRound, ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DemoCredential {
  role: "admin" | "member";
  label: string;
  username: string;
  password: string;
}

interface AdminCredentialsTagProps {
  credentials: DemoCredential[];
  onAutoFill: (username: string, password: string) => void;
}

export const AdminCredentialsTag: React.FC<AdminCredentialsTagProps> = ({
  credentials,
  onAutoFill,
}) => {
  const [selectedRole, setSelectedRole] = useState<"admin" | "member">(
    credentials[0]?.role ?? "admin",
  );
  const [filled, setFilled] = useState(false);
  const [copiedField, setCopiedField] = useState<"user" | "pass" | null>(null);

  if (credentials.length === 0) return null;

  const activeCred =
    credentials.find((c) => c.role === selectedRole) ?? credentials[0];
  const isAdmin = activeCred.role === "admin";

  const handleAutoFill = () => {
    onAutoFill(activeCred.username, activeCred.password);
    setFilled(true);
    setTimeout(() => setFilled(false), 1800);
  };

  const handleCopy = async (value: string, field: "user" | "pass") => {
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <div className="fixed top-0 right-4 sm:right-10 z-30 flex flex-col items-center animate-hanging-card pointer-events-auto">
      {/* Hanging Thread */}
      <div className="w-px h-6 sm:h-8 bg-linear-to-b from-[#c4c7c5] via-[#8e918f] to-[#5f6368] dark:from-[#444746] dark:via-[#747775] dark:to-[#9aa0a6]" />

      {/* Pin / Eyelet Ring */}
      <div className="w-2.5 h-2.5 -mt-1 rounded-full border-2 border-[#747775] dark:border-[#9aa0a6] bg-[#f0f4f9] dark:bg-[#1e1f20] z-10 shadow-2xs" />

      {/* Hanging Card */}
      <div className="-mt-1.5 w-64 sm:w-68 rounded-2xl bg-white/95 dark:bg-[#131314]/95 backdrop-blur-md border border-[#e1e3e1] dark:border-[#333537] shadow-[0_10px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className={cn(
                "w-6 h-6 rounded-lg flex items-center justify-center shrink-0",
                isAdmin
                  ? "bg-[#e8f0fe] dark:bg-[#004a77] text-[#0b57d0] dark:text-[#c2e7ff]"
                  : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300",
              )}
            >
              {isAdmin ? <ShieldCheck size={14} /> : <User size={14} />}
            </div>
            <span className="text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
              {activeCred.label}
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f0f4f9] dark:bg-[#282a2c] text-[#444746] dark:text-[#c4c7c5] font-medium shrink-0">
            ENV
          </span>
        </div>

        {/* Role Switcher when multiple credentials exist */}
        {credentials.length > 1 && (
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-[#f0f4f9] dark:bg-[#1e1f20] border border-[#e1e3e1]/70 dark:border-[#333537]">
            {credentials.map((cred) => {
              const active = cred.role === activeCred.role;
              return (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(cred.role);
                    setFilled(false);
                  }}
                  className={cn(
                    "py-1 px-2 rounded-lg text-[11px] font-medium transition-all cursor-pointer capitalize",
                    active
                      ? "bg-white dark:bg-[#282a2c] text-[#1f1f1f] dark:text-[#e3e3e3] shadow-2xs"
                      : "text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-[#e3e3e3]",
                  )}
                >
                  {cred.role}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f8fafd] dark:bg-[#1e1f20] border border-[#e1e3e1]/70 dark:border-[#333537] px-2.5 py-1.5">
            <div className="min-w-0">
              <span className="block text-[10px] text-[#444746] dark:text-[#c4c7c5]">
                Username
              </span>
              <span className="block font-mono text-[11px] text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                {activeCred.username}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(activeCred.username, "user")}
              title="Copy username"
              className="p-1 rounded-md text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              {copiedField === "user" ? (
                <Check
                  size={12}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <Copy size={12} />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f8fafd] dark:bg-[#1e1f20] border border-[#e1e3e1]/70 dark:border-[#333537] px-2.5 py-1.5">
            <div className="min-w-0">
              <span className="block text-[10px] text-[#444746] dark:text-[#c4c7c5]">
                Password
              </span>
              <span className="block font-mono text-[11px] text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                {activeCred.password}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(activeCred.password, "pass")}
              title="Copy password"
              className="p-1 rounded-md text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              {copiedField === "pass" ? (
                <Check
                  size={12}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <Copy size={12} />
              )}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAutoFill}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 px-3 text-xs font-medium bg-[#c2e7ff] hover:bg-[#b3defa] active:scale-[0.98] text-[#001d35] dark:bg-[#004a77] dark:hover:bg-[#005a91] dark:text-[#c2e7ff] transition-all cursor-pointer"
        >
          {filled ? <Check size={13} /> : <KeyRound size={13} />}
          <span>{filled ? "Filled" : "Auto-fill"}</span>
        </button>
      </div>
    </div>
  );
};
