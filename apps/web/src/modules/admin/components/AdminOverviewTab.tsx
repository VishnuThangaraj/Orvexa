import React from "react";
import {
  ChevronRight,
  HardDrive,
  Loader2,
  Lock,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useAdminOverview } from "../hooks/use-admin.hooks";
import type { AdminTabId } from "../types/admin.types";
import { formatBytes } from "../utils/admin.utils";
import { ActivityBarChart, DonutChart } from "./AdminCharts";

interface AdminOverviewTabProps {
  onNavigateTab: (tab: AdminTabId) => void;
  onOpenCreateMember: () => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  onNavigateTab,
  onOpenCreateMember,
}) => {
  const { data, isLoading, isError, refetch } = useAdminOverview();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-[#444746] dark:text-[#c4c7c5] gap-2.5">
        <Loader2
          size={18}
          className="animate-spin text-[#0b57d0] dark:text-[#a8c7fa]"
        />
        <span>Loading workspace metrics...</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-8 text-center space-y-3">
        <p className="text-sm text-red-600 dark:text-red-400">
          Failed to load workspace overview.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2 rounded-full text-xs font-medium bg-[#0b57d0] text-white cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const kpis = [
    {
      label: "Total Members",
      value: data.users.total,
      sub: `${data.users.active} active · ${data.users.inactive} inactive`,
      icon: Users,
      accent:
        "bg-[#e8f0fe] text-[#0b57d0] dark:bg-[#004a77] dark:text-[#c2e7ff]",
      onClick: () => onNavigateTab("members"),
    },
    {
      label: "Administrators",
      value: data.users.admins,
      sub: `${data.users.members} standard members`,
      icon: ShieldCheck,
      accent:
        "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
      onClick: () => onNavigateTab("members"),
    },
    {
      label: "Locked Accounts",
      value: data.users.locked,
      sub:
        data.users.locked > 0
          ? "Requires admin unlock"
          : "All accounts healthy",
      icon: Lock,
      accent:
        data.users.locked > 0
          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
          : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
      onClick: () => onNavigateTab("security"),
    },
    {
      label: "Storage Used",
      value: formatBytes(data.storage.totalBytes),
      sub: `${data.storage.totalAssets.toLocaleString()} active assets`,
      icon: HardDrive,
      accent:
        "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
      onClick: () => onNavigateTab("storage"),
    },
  ];

  const unlockedActive = Math.max(0, data.users.active - data.users.locked);
  const memberSegments = [
    {
      label: "Active & Unlocked",
      value: unlockedActive,
      color: "#1e8e3e",
    },
    {
      label: "Locked",
      value: data.users.locked,
      color: "#e37400",
    },
    {
      label: "Inactive",
      value: data.users.inactive,
      color: "#d93025",
    },
  ];

  const activityBars = [
    {
      label: "Mail Messages",
      value: data.activity.mailMessages,
      color: "#1a73e8",
    },
    {
      label: "Chat Messages",
      value: data.activity.chatMessages,
      color: "#007b83",
    },
    {
      label: "Drive Files",
      value: data.activity.driveFiles,
      color: "#1e8e3e",
    },
    {
      label: "Calendar Events",
      value: data.activity.calendarEvents,
      color: "#8430ce",
    },
    {
      label: "Meetings",
      value: data.activity.meetings,
      color: "#e37400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="text-left rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-5 flex items-start justify-between gap-4 hover:border-[#0b57d0]/40 dark:hover:border-[#a8c7fa]/40 hover:shadow-sm transition-all cursor-pointer group"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#444746] dark:text-[#c4c7c5]">
                  {item.label}
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#444746] dark:text-[#c4c7c5] truncate">
                  {item.sub}
                </p>
              </div>
              <div
                className={`p-2.5 rounded-2xl shrink-0 transition-transform group-hover:scale-105 ${item.accent}`}
              >
                <Icon size={20} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Minimal Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                Member Account Health
              </h2>
              <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
                Distribution of active, locked, and inactive accounts
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("members")}
              className="text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          <DonutChart
            segments={memberSegments}
            centerValue={data.users.total}
            centerLabel="Members"
          />
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-6 space-y-4">
          <div>
            <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              Workspace Module Activity
            </h2>
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
              Relative volume across Orvexa services
            </p>
          </div>

          <ActivityBarChart items={activityBars} />
        </div>
      </div>

      {/* Quick Actions Card */}
      <div className="rounded-3xl bg-white dark:bg-[#1e1f20] border border-[#e1e3e1] dark:border-[#333537] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              Quick Administrative Actions
            </h2>
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5]">
              Jump directly to common Google-style workspace management tasks.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateMember}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] text-white dark:text-[#062e6f] text-sm font-medium transition-colors cursor-pointer shrink-0"
          >
            <UserPlus size={16} />
            <span>Add New Member</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: "Manage Directory",
              desc: "Edit profiles, roles & access",
              tab: "members" as AdminTabId,
            },
            {
              title: "Sessions & Lockouts",
              desc: "Revoke tokens or unlock users",
              tab: "security" as AdminTabId,
            },
            {
              title: "Audit & Storage",
              desc: "Inspect logs & asset usage",
              tab: "audit-logs" as AdminTabId,
            },
          ].map((action) => (
            <button
              key={action.tab}
              type="button"
              onClick={() => onNavigateTab(action.tab)}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#e1e3e1] dark:border-[#333537] bg-[#f8fafd] dark:bg-[#131314]/60 hover:bg-[#edf2fa] dark:hover:bg-[#282a2c] px-4 py-3.5 text-left transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                  {action.title}
                </div>
                <div className="text-xs text-[#444746] dark:text-[#c4c7c5] truncate">
                  {action.desc}
                </div>
              </div>
              <ChevronRight
                size={16}
                className="text-[#444746] dark:text-[#c4c7c5] shrink-0"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
