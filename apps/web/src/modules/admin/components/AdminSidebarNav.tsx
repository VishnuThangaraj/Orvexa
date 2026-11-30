import React from "react";
import {
  ArrowLeft,
  FileSearch,
  HardDrive,
  KeyRound,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { AdminTabId } from "../types/admin.types";

interface AdminNavItem {
  id: AdminTabId;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconColor: string;
}

const NAV_ITEMS: AdminNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Workspace health & metrics",
    icon: LayoutDashboard,
    iconColor: "text-[#0b57d0] dark:text-[#a8c7fa]",
  },
  {
    id: "members",
    label: "Members",
    description: "Directory, roles & access",
    icon: Users,
    iconColor: "text-[#1a73e8] dark:text-[#8ab4f8]",
  },
  {
    id: "security",
    label: "Security & sessions",
    description: "Locks, passwords & devices",
    icon: KeyRound,
    iconColor: "text-[#137333] dark:text-[#81c995]",
  },
  {
    id: "audit-logs",
    label: "Audit logs",
    description: "Activity & request trail",
    icon: FileSearch,
    iconColor: "text-[#8430ce] dark:text-[#d7aefb]",
  },
  {
    id: "storage",
    label: "Storage",
    description: "Quota & file assets",
    icon: HardDrive,
    iconColor: "text-[#e37400] dark:text-[#fdd663]",
  },
];

interface AdminSidebarNavProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  adminName?: string;
}

export const AdminSidebarNav: React.FC<AdminSidebarNavProps> = ({
  activeTab,
  onSelectTab,
  adminName,
}) => {
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile / Tablet horizontal pill tabs */}
      <nav
        aria-label="Admin sections"
        className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-2 w-full"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm whitespace-nowrap transition-all cursor-pointer shrink-0",
                isActive
                  ? "bg-[#c2e7ff] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff] font-medium shadow-2xs"
                  : "bg-white dark:bg-[#1e1f20] text-[#444746] dark:text-[#c4c7c5] border border-[#e1e3e1] dark:border-[#333537] hover:bg-[#e1e3e1]/50 dark:hover:bg-[#282a2c]",
              )}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Google Admin Console Navigation Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 sticky top-6 self-start">
        <div className="bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] rounded-3xl p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-none space-y-3">
          {/* Console Identity Header */}
          <div className="flex items-center gap-3 px-2.5 pt-2 pb-3 border-b border-[#e1e3e1] dark:border-[#333537]">
            <div className="w-10 h-10 rounded-2xl bg-[#e8f0fe] dark:bg-[#004a77] text-[#0b57d0] dark:text-[#c2e7ff] flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                Orvexa Admin
              </p>
              <p className="text-xs text-[#444746] dark:text-[#c4c7c5] truncate">
                {adminName ? `Signed in as ${adminName}` : "Workspace console"}
              </p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav aria-label="Admin console navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all cursor-pointer",
                    isActive
                      ? "bg-[#c2e7ff] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff]"
                      : "text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#f0f4f9] dark:hover:bg-[#282a2c]",
                  )}
                >
                  <Icon
                    size={18}
                    className={cn(
                      "shrink-0",
                      isActive
                        ? "text-[#001d35] dark:text-[#c2e7ff]"
                        : item.iconColor,
                    )}
                  />
                  <div className="min-w-0">
                    <div
                      className={cn(
                        "text-sm truncate",
                        isActive ? "font-medium" : "font-normal",
                      )}
                    >
                      {item.label}
                    </div>
                    <div
                      className={cn(
                        "text-[11px] truncate",
                        isActive
                          ? "text-[#001d35]/75 dark:text-[#c2e7ff]/80"
                          : "text-[#444746] dark:text-[#c4c7c5]",
                      )}
                    >
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Back to Workspace */}
          <div className="pt-2 border-t border-[#e1e3e1] dark:border-[#333537]">
            <button
              type="button"
              onClick={() => navigate("/home")}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-2xl text-xs font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-[#f0f4f9] dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Orvexa Home</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
