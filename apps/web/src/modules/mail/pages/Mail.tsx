import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Menu, X } from "lucide-react";
import MailSidebar from "../components/MailSidebar";
import MailInbox from "../components/mail-category/MailInbox";
import useMail from "../hooks/use-mail";
import MailPagination from "../components/MailPagination";
import MailStarred from "../components/mail-category/MailStarred";
import MailSnoozed from "../components/mail-category/MailSnoozed";
import MailSent from "../components/mail-category/MailSent";
import MailDrafts from "../components/mail-category/MailDrafts";
import MailTrash from "../components/mail-category/MailTrash";
import MailLabelView from "../components/mail-category/MailLabelView";
import MailThreadView from "../components/thread/MailThreadView";
import MailComposeModal from "../components/MailComposeModal";
import { useMailStore } from "../store/mail.store";
import { useLabels } from "../hooks/use-mail.labels";
import WorkspaceRightSidebar from "@/common/components/WorkspaceRightSidebar";

const Mail: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeItem, activeLabelId, handleSelectItem } = useMail();
  const { data: labels = [] } = useLabels();
  const activeLabel = activeLabelId
    ? labels.find((l) => l.id === activeLabelId)
    : undefined;
  const activeThreadId = useMailStore((state) => state.activeThreadId);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const composeParam = searchParams.get("compose") === "true";
  const toParam = searchParams.get("to");
  const showCompose = isComposeOpen || composeParam;

  const urlThreadId = searchParams.get("threadId");
  const skipNextUrlSyncRef = useRef(false);

  // Sync URL ?threadId= -> Mail store (supports deep linking & browser Back button)
  useEffect(() => {
    const storeThreadId = useMailStore.getState().activeThreadId;
    if (urlThreadId && storeThreadId !== urlThreadId) {
      skipNextUrlSyncRef.current = true;
      useMailStore.setState({
        activeThreadId: urlThreadId,
        activeMessageId: urlThreadId,
        openedFromCategory: activeItem,
      });
    } else if (!urlThreadId && storeThreadId) {
      skipNextUrlSyncRef.current = true;
      useMailStore.getState().closeThread();
    }
  }, [urlThreadId, activeItem]);

  // Keep openedFromCategory synced when switching views while no thread is open
  useEffect(() => {
    if (!activeThreadId) {
      useMailStore.getState().setOpenedFromCategory(activeItem);
    }
  }, [activeItem, activeThreadId]);

  // Sync Mail store activeThreadId -> URL ?threadId= so browser Back returns to the mail list
  useEffect(() => {
    if (skipNextUrlSyncRef.current) {
      skipNextUrlSyncRef.current = false;
      return;
    }

    const next = new URLSearchParams(window.location.search);
    const currentUrlThreadId = next.get("threadId");
    if (activeThreadId && currentUrlThreadId !== activeThreadId) {
      next.set("threadId", activeThreadId);
      setSearchParams(next);
    } else if (!activeThreadId && currentUrlThreadId) {
      next.delete("threadId");
      setSearchParams(next, { replace: true });
    }
  }, [activeThreadId, setSearchParams]);

  const handleCategoryChange = (id: string) => {
    useMailStore.getState().closeThread();
    useMailStore.getState().setPage(1);
    useMailStore.getState().clearSelection();
    handleSelectItem(id);
    setIsMobileSidebarOpen(false);
  };

  const handleCloseCompose = () => {
    setIsComposeOpen(false);
    if (composeParam || toParam) {
      const next = new URLSearchParams(searchParams);
      next.delete("compose");
      next.delete("to");
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <div className="relative flex h-full w-full bg-[#f6f8fc] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] overflow-hidden p-2 md:py-2 md:pr-4 md:pl-0 transition-colors">
      {/* Desktop Left Mail Navigation Sidebar */}
      <div className="hidden lg:flex shrink-0 h-full">
        <MailSidebar
          activeItem={activeItem}
          onSelectItem={handleCategoryChange}
          onCompose={() => setIsComposeOpen(true)}
        />
      </div>

      {/* Mobile Drawer Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative z-50 h-full bg-[#f6f8fc] dark:bg-[#131314] shadow-2xl border-r border-[#e1e3e1] dark:border-[#303134] flex flex-col">
            <div className="flex items-center justify-end px-3 pt-2">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close mail navigation"
                className="p-2 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <MailSidebar
              activeItem={activeItem}
              onSelectItem={handleCategoryChange}
              onCompose={() => {
                setIsMobileSidebarOpen(false);
                setIsComposeOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Mail Surface - Modern Gmail M3 Rounded Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-white dark:bg-[#1e1f20] rounded-2xl border border-[#e1e3e1]/80 dark:border-[#303134] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden relative">
        {/* Compact Mobile Top Bar */}
        <div className="flex lg:hidden items-center justify-between px-3 py-2 border-b border-[#eceef2] dark:border-[#303134] bg-[#f8fafd] dark:bg-[#282a2c]">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            aria-label="Open mail folders"
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full text-xs font-medium text-[#444746] dark:text-[#e3e3e3] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <Menu className="size-4" />
            <span className="capitalize">
              {activeLabelId ? (activeLabel?.name ?? "Label") : activeItem}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsComposeOpen(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#c2e7ff] text-[#001d35] text-xs font-semibold cursor-pointer"
          >
            Compose
          </button>
        </div>

        {activeThreadId ? (
          <MailThreadView />
        ) : (
          <>
            <MailPagination activeCategory={activeItem} />
            {activeItem === "inbox" && <MailInbox />}
            {activeItem === "starred" && <MailStarred />}
            {activeItem === "snoozed" && <MailSnoozed />}
            {activeItem === "sent" && <MailSent />}
            {activeItem === "drafts" && <MailDrafts />}
            {activeItem === "trash" && <MailTrash />}
            {activeLabelId && (
              <MailLabelView
                key={activeLabelId}
                labelId={activeLabelId}
                onBackToInbox={() => handleCategoryChange("inbox")}
              />
            )}
          </>
        )}
      </div>

      {/* Right Workspace Sidebar (Tasks & Contacts) */}
      <WorkspaceRightSidebar />

      {/* Floating Gmail Compose Dock */}
      <MailComposeModal
        isOpen={showCompose}
        onClose={handleCloseCompose}
        initialTo={toParam}
      />
    </div>
  );
};

export default Mail;
