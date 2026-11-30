import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMailStore } from "../../store/mail.store";
import { mailApi } from "../../api/mail.api";
import { mailKeys } from "../../hooks/use-mail.inbox";
import { useUpdateThreadLabels } from "../../hooks/use-mail.labels";
import useMail from "../../hooks/use-mail";
import { makeLabelCategory } from "../../constants/mail.constants";
import type { MailLabelSummary } from "../../types";
import MailThreadToolbar from "./MailThreadToolbar";
import MailThreadHeader from "./MailThreadHeader";
import MailCollapsedMessageRow from "./MailCollapsedMessageRow";
import MailExpandedMessageCard from "./MailExpandedMessageCard";
import MailThreadBottomBar from "./MailThreadBottomBar";
import MailInlineReplyComposer from "./MailInlineReplyComposer";
import { LoaderInPage } from "@/common/components/ui/Loader/Loader";
import { cn } from "@/lib/utils";

export interface MailThreadViewProps {
  className?: string;
  onBack?: () => void;
}

export const MailThreadView: React.FC<MailThreadViewProps> = ({
  className,
  onBack,
}) => {
  const queryClient = useQueryClient();
  const { handleSelectItem } = useMail();
  const updateThreadLabelsMutation = useUpdateThreadLabels();
  const {
    activeThreadId,
    activeMessageId,
    closeThread,
    openedFromCategory,
    optimisticUpdateMessage,
  } = useMailStore();

  const [expandedOverrides, setExpandedOverrides] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [reactionsMap, setReactionsMap] = useState<
    Record<string, Record<string, number>>
  >({});
  const [activeComposer, setActiveComposer] = useState<{
    messageId: string;
    mode: "reply" | "replyAll" | "forward";
  } | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...mailKeys.all, "thread", activeThreadId],
    queryFn: async () => {
      const result = await mailApi.getThread(activeThreadId!);
      // Opening a thread marks its messages as read on the server;
      // refresh sidebar counts and mail lists without re-fetching this thread.
      void queryClient.invalidateQueries({
        queryKey: mailKeys.all,
        predicate: (query) => query.queryKey[1] !== "thread",
      });
      return result;
    },
    enabled: Boolean(activeThreadId),
  });

  const threadKey = activeThreadId ?? "__default__";

  const { threadLabels, threadLabelSets } = useMemo(() => {
    const msgs = data?.messages ?? [];
    const labelMap = new Map<string, MailLabelSummary>();
    const sets: Array<Set<string>> = [];

    for (const msg of msgs) {
      const msgSet = new Set<string>();
      for (const lbl of msg.labels ?? []) {
        msgSet.add(lbl.id);
        if (!labelMap.has(lbl.id)) {
          labelMap.set(lbl.id, lbl);
        }
      }
      sets.push(msgSet);
    }

    return {
      threadLabels: Array.from(labelMap.values()),
      threadLabelSets: sets,
    };
  }, [data?.messages]);

  const handleRemoveThreadLabel = async (label: MailLabelSummary) => {
    const targetThreadId = data?.threadId || activeThreadId;
    if (!targetThreadId) return;
    try {
      await updateThreadLabelsMutation.mutateAsync({
        threadId: targetThreadId,
        payload: { removeLabelIds: [label.id] },
      });
    } catch (err) {
      console.error("Failed to remove label from thread:", err);
    }
  };

  const handleNavigateToLabel = (label: MailLabelSummary) => {
    closeThread();
    useMailStore.getState().setPage(1);
    useMailStore.getState().clearSelection();
    handleSelectItem(makeLabelCategory(label.id));
  };

  const isMessageExpanded = (
    msgId: string,
    idx: number,
    totalCount: number,
  ): boolean => {
    const threadOverrides = expandedOverrides[threadKey];
    if (threadOverrides && msgId in threadOverrides) {
      return threadOverrides[msgId];
    }
    return msgId === activeMessageId || idx === totalCount - 1;
  };

  const allExpanded = Boolean(
    data?.messages &&
      data.messages.length > 0 &&
      data.messages.every((msg, idx) =>
        isMessageExpanded(msg.id, idx, data.messages.length),
      ),
  );

  const toggleMessageExpanded = (id: string, idx: number, totalCount: number) => {
    const currentlyExpanded = isMessageExpanded(id, idx, totalCount);
    setExpandedOverrides((prev) => ({
      ...prev,
      [threadKey]: {
        ...(prev[threadKey] || {}),
        [id]: !currentlyExpanded,
      },
    }));
  };

  const handleToggleAllExpanded = () => {
    if (!data?.messages) return;
    const nextState = !allExpanded;
    const nextMap: Record<string, boolean> = {};
    data.messages.forEach((m) => {
      nextMap[m.id] = nextState;
    });
    setExpandedOverrides((prev) => ({
      ...prev,
      [threadKey]: nextMap,
    }));
  };

  const handleToggleStar = async (messageId: string, currentStarred: boolean) => {
    const nextStarred = !currentStarred;
    optimisticUpdateMessage(messageId, { isStarred: nextStarred });

    try {
      await mailApi.updateMessageState(messageId, { isStarred: nextStarred });
      queryClient.invalidateQueries({
        queryKey: [...mailKeys.all, "thread", activeThreadId],
      });
      queryClient.invalidateQueries({ queryKey: mailKeys.all });
    } catch (err) {
      console.error("Failed to toggle star:", err);
    }
  };

  const handleReactEmoji = (messageId: string, emoji: string) => {
    setReactionsMap((prev) => {
      const currentMsgReactions = prev[messageId] || {};
      const currentCount = currentMsgReactions[emoji] || 0;
      return {
        ...prev,
        [messageId]: {
          ...currentMsgReactions,
          [emoji]: currentCount + 1,
        },
      };
    });
  };

  const handleRemoveInboxLabel = async () => {
    if (!data?.messages?.[0]) return;
    try {
      await mailApi.updateMessageState(data.messages[0].id, {
        isArchived: true,
      });
      queryClient.invalidateQueries({ queryKey: mailKeys.all });
      closeThread();
    } catch (err) {
      console.error("Failed to archive:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#1e1f20] overflow-hidden">
        <MailThreadToolbar onBack={onBack} />
        <div className="flex-1 flex items-center justify-center">
          <LoaderInPage />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#1e1f20] overflow-hidden">
        <MailThreadToolbar onBack={onBack} />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#444746] dark:text-[#c4c7c5]">
          <p className="font-medium text-base text-[#1f1f1f] dark:text-[#e3e3e3] mb-2">
            Unable to load conversation
          </p>
          <p className="text-sm mb-4">
            {error instanceof Error ? error.message : "Conversation thread not found"}
          </p>
          <button
            type="button"
            onClick={closeThread}
            className="px-5 py-2 bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:text-[#062e6f] text-white text-xs font-medium rounded-full cursor-pointer transition-colors"
          >
            Back to {openedFromCategory}
          </button>
        </div>
      </div>
    );
  }

  const { subject, messages } = data;
  const isInbox = openedFromCategory === "inbox";

  return (
    <div
      className={cn(
        "flex-1 flex flex-col h-full bg-white dark:bg-[#1e1f20] overflow-hidden",
        className,
      )}
    >
      {/* Top Action Toolbar */}
      <MailThreadToolbar
        onBack={onBack}
        threadId={data.threadId}
        threadLabels={threadLabels}
        threadLabelSets={threadLabelSets}
      />

      {/* Main Thread Content Scroll Container */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {/* Subject and Action Header */}
        <MailThreadHeader
          subject={subject}
          labels={threadLabels}
          onSelectLabel={handleNavigateToLabel}
          onRemoveLabel={handleRemoveThreadLabel}
          showInboxBadge={isInbox}
          onRemoveInboxLabel={handleRemoveInboxLabel}
          messageCount={messages.length}
          allExpanded={allExpanded}
          onToggleAllExpanded={handleToggleAllExpanded}
        />

        {/* Conversation Thread Messages */}
        <div className="divide-y divide-[#eceef2] dark:divide-[#2a2b2e]">
          {messages.map((message, idx) => {
            const isExpanded = isMessageExpanded(message.id, idx, messages.length);
            const isLastMessage = idx === messages.length - 1;
            const isComposingForThis =
              activeComposer?.messageId === message.id;

            if (!isExpanded) {
              return (
                <MailCollapsedMessageRow
                  key={message.id}
                  message={message}
                  onExpand={() =>
                    toggleMessageExpanded(message.id, idx, messages.length)
                  }
                  onToggleStar={() =>
                    handleToggleStar(message.id, message.isStarred)
                  }
                />
              );
            }

            return (
              <MailExpandedMessageCard
                key={message.id}
                message={message}
                reactions={reactionsMap[message.id]}
                onReactEmoji={(emoji) => handleReactEmoji(message.id, emoji)}
                onToggleStar={() =>
                  handleToggleStar(message.id, message.isStarred)
                }
                onReply={() =>
                  setActiveComposer({
                    messageId: message.id,
                    mode: "reply",
                  })
                }
                onReplyAll={() =>
                  setActiveComposer({
                    messageId: message.id,
                    mode: "replyAll",
                  })
                }
                onForward={() =>
                  setActiveComposer({
                    messageId: message.id,
                    mode: "forward",
                  })
                }
                onDelete={() => {
                  mailApi
                    .updateMessageState(message.id, { isTrashed: true })
                    .then(() => {
                      queryClient.invalidateQueries({
                        queryKey: [...mailKeys.all, "thread", activeThreadId],
                      });
                      queryClient.invalidateQueries({
                        queryKey: mailKeys.all,
                      });
                    });
                }}
              >
                {/* Inline Composer if actively replying to this message */}
                {isComposingForThis && (
                  <MailInlineReplyComposer
                    message={message}
                    initialMode={activeComposer.mode}
                    onCancel={() => setActiveComposer(null)}
                    onSent={() => {
                      setActiveComposer(null);
                      queryClient.invalidateQueries({
                        queryKey: [...mailKeys.all, "thread", activeThreadId],
                      });
                      queryClient.invalidateQueries({
                        queryKey: mailKeys.all,
                      });
                    }}
                  />
                )}

                {/* Bottom Action Bar on the last message (when not already composing for this message) */}
                {isLastMessage && !isComposingForThis && (
                  <MailThreadBottomBar
                    onReply={() =>
                      setActiveComposer({
                        messageId: message.id,
                        mode: "reply",
                      })
                    }
                    onForward={() =>
                      setActiveComposer({
                        messageId: message.id,
                        mode: "forward",
                      })
                    }
                    onReactEmoji={(emoji) =>
                      handleReactEmoji(message.id, emoji)
                    }
                  />
                )}
              </MailExpandedMessageCard>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MailThreadView;
