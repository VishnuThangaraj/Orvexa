import React, { useState } from "react";
import { Inbox, Mail, Tag } from "lucide-react";
import { makeLabelCategory } from "../../constants/mail.constants";
import { useLabelMessages, useLabels } from "../../hooks/use-mail.labels";
import { useMailStore } from "../../store/mail.store";
import { GmailLabelIcon } from "../MailIcons";
import MailCategoryView from "./MailCategoryView";
import { cn } from "@/lib/utils";

export interface MailLabelViewProps {
  labelId: string;
  onBackToInbox?: () => void;
}

type LabelFilterTab = "all" | "unread";

export const MailLabelView: React.FC<MailLabelViewProps> = ({
  labelId,
  onBackToInbox,
}) => {
  const { page, limit } = useMailStore();
  const [activeTab, setActiveTab] = useState<LabelFilterTab>("all");
  const { data: labels = [] } = useLabels();

  const activeLabel = labels.find((l) => l.id === labelId);

  const queryOptions =
    activeTab === "unread" ? { page, limit, isRead: false } : { page, limit };

  const { data, isLoading, isError, error } = useLabelMessages(
    labelId,
    queryOptions,
  );

  const headerBanner = (
    <div className="flex items-center justify-between border-b border-[#eceef2] dark:border-[#2a2b2e] bg-white dark:bg-[#1e1f20] px-4 shrink-0 select-none">
      <div className="flex items-center gap-2 overflow-x-auto">
        <div className="flex items-center gap-2 pr-3 py-2.5 border-r border-[#eceef2] dark:border-[#2a2b2e] mr-1">
          <GmailLabelIcon
            size={16}
            filled={Boolean(activeLabel?.color)}
            style={
              activeLabel?.color ? { color: activeLabel.color } : undefined
            }
            className={cn(
              !activeLabel?.color && "text-[#5f6368] dark:text-[#9aa0a6]",
            )}
          />
          <span className="text-[13.5px] font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] truncate max-w-[180px]">
            {activeLabel?.name ?? "Label"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab("all");
            useMailStore.getState().setPage(1);
          }}
          className={cn(
            "relative flex items-center gap-2 px-3.5 h-11 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
            activeTab === "all"
              ? "text-[#0b57d0] dark:text-[#a8c7fa]"
              : "text-[#444746] dark:text-[#c4c7c5] hover:bg-[#f2f6fc]/80 dark:hover:bg-[#282a2c]",
          )}
        >
          <Inbox className="size-3.5 shrink-0" />
          <span>All</span>
          {activeTab === "all" && (
            <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-[#0b57d0] dark:bg-[#a8c7fa]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("unread");
            useMailStore.getState().setPage(1);
          }}
          className={cn(
            "relative flex items-center gap-2 px-3.5 h-11 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
            activeTab === "unread"
              ? "text-[#0b57d0] dark:text-[#a8c7fa]"
              : "text-[#444746] dark:text-[#c4c7c5] hover:bg-[#f2f6fc]/80 dark:hover:bg-[#282a2c]",
          )}
        >
          <Mail className="size-3.5 shrink-0" />
          <span>Unread</span>
          {activeTab === "unread" && (
            <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-[#0b57d0] dark:bg-[#a8c7fa]" />
          )}
        </button>
      </div>

      {isError && onBackToInbox && (
        <button
          type="button"
          onClick={onBackToInbox}
          className="text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:underline cursor-pointer shrink-0 ml-2"
        >
          Back to Inbox
        </button>
      )}
    </div>
  );

  return (
    <MailCategoryView
      category={makeLabelCategory(labelId) as `label:${string}`}
      data={data}
      isLoading={isLoading}
      isError={isError}
      error={error}
      emptyIcon={Tag}
      emptyTitle={
        activeTab === "unread"
          ? `No unread conversations in "${activeLabel?.name ?? "this label"}"`
          : `No conversations with label "${activeLabel?.name ?? "this label"}"`
      }
      emptyDescription={
        activeTab === "unread"
          ? "All emails with this label have been read."
          : "Apply this label from the toolbar or any conversation to organize messages here."
      }
      errorLabel="Error loading labeled messages"
      topBanner={headerBanner}
    />
  );
};

export default MailLabelView;
