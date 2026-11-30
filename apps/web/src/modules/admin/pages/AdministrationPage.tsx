import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import type { AdminTabId } from "../types/admin.types";
import { AdminSidebarNav } from "../components/AdminSidebarNav";
import { AdminOverviewTab } from "../components/AdminOverviewTab";
import { AdminMembersTab } from "../components/AdminMembersTab";
import { AdminSecurityTab } from "../components/AdminSecurityTab";
import { AdminAuditLogsTab } from "../components/AdminAuditLogsTab";
import { AdminStorageTab } from "../components/AdminStorageTab";
import { CreateMemberModal } from "../components/CreateMemberModal";

const VALID_TABS: AdminTabId[] = [
  "overview",
  "members",
  "security",
  "audit-logs",
  "storage",
];

const TAB_HEADERS: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Workspace Overview",
    subtitle:
      "Monitor member health, storage capacity, and activity across Orvexa.",
  },
  members: {
    title: "Directory & Members",
    subtitle:
      "Create accounts, assign administrator roles, and manage member access.",
  },
  security: {
    title: "Security & Sessions",
    subtitle:
      "Unlock locked accounts and inspect or revoke active user sessions.",
  },
  "audit-logs": {
    title: "Audit Logs",
    subtitle:
      "Inspect API activity, status codes, and request metadata across the workspace.",
  },
  storage: {
    title: "Storage & Assets",
    subtitle:
      "Track storage consumption by file type, backend, and top workspace users.",
  },
};

const AdministrationPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const tabParam = searchParams.get("tab") as AdminTabId | null;
  const activeTab: AdminTabId =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "overview";

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleSelectTab = (tab: AdminTabId) => {
    if (tab === "overview") {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  const header = TAB_HEADERS[activeTab];

  return (
    <div className="min-h-full w-full bg-[#f0f4f9] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          <AdminSidebarNav
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            adminName={user?.fullName}
          />

          <main className="flex-1 w-full min-w-0 space-y-6">
            {/* Section Header */}
            <div className="px-1">
              <h1 className="text-2xl sm:text-[26px] font-normal tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {header.title}
              </h1>
              <p className="mt-1 text-sm text-[#444746] dark:text-[#c4c7c5]">
                {header.subtitle}
              </p>
            </div>

            {activeTab === "overview" && (
              <AdminOverviewTab
                onNavigateTab={handleSelectTab}
                onOpenCreateMember={() => setIsCreateModalOpen(true)}
              />
            )}

            {activeTab === "members" && (
              <AdminMembersTab
                onOpenCreateMember={() => setIsCreateModalOpen(true)}
                onNotify={setToastMessage}
              />
            )}

            {activeTab === "security" && (
              <AdminSecurityTab onNotify={setToastMessage} />
            )}

            {activeTab === "audit-logs" && <AdminAuditLogsTab />}

            {activeTab === "storage" && <AdminStorageTab />}
          </main>
        </div>
      </div>

      {/* Create Member Modal */}
      {isCreateModalOpen && (
        <CreateMemberModal
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={setToastMessage}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl bg-[#1f1f1f] dark:bg-[#e3e3e3] text-white dark:text-[#1f1f1f] px-4 py-3 text-sm font-medium shadow-xl">
          <CheckCircle2
            size={16}
            className="text-emerald-400 dark:text-emerald-600 shrink-0"
          />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default AdministrationPage;
