import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Palette,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  GMAIL_LABEL_COLORS,
  MAIL_MENU,
  makeLabelCategory,
  type MailMenuItem,
} from "../constants/mail.constants";
import { ComposePencilIcon, GmailLabelIcon } from "./MailIcons";
import { useMailCounts } from "../hooks/use-mail.counts";
import { useLabels, useUpdateLabel } from "../hooks/use-mail.labels";
import type { MailLabelWithCounts } from "../types";
import LabelFormModal from "./labels/LabelFormModal";
import DeleteLabelModal from "./labels/DeleteLabelModal";
import { cn } from "@/lib/utils";

export interface MailSidebarProps {
  className?: string;
  onCompose?: () => void;
  activeItem?: string;
  onSelectItem?: (id: string) => void;
}

interface LabelContextMenuState {
  label: MailLabelWithCounts;
  top: number;
  left: number;
  showColors: boolean;
}

export const MailSidebar: React.FC<MailSidebarProps> = ({
  className = "",
  onCompose,
  activeItem = "inbox",
  onSelectItem,
}) => {
  const activeId = activeItem;
  const { data: counts } = useMailCounts();
  const { data: labels = [], isLoading: isLabelsLoading } = useLabels();
  const updateLabelMutation = useUpdateLabel();

  const [labelsExpanded, setLabelsExpanded] = useState(true);
  const [formModalState, setFormModalState] = useState<{
    isOpen: boolean;
    mode: "create" | "edit";
    label?: MailLabelWithCounts | null;
  }>({ isOpen: false, mode: "create", label: null });
  const [deleteTarget, setDeleteTarget] =
    useState<MailLabelWithCounts | null>(null);
  const [contextMenu, setContextMenu] =
    useState<LabelContextMenuState | null>(null);

  useEffect(() => {
    if (!contextMenu) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setContextMenu(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [contextMenu]);

  const handleSelect = (item: MailMenuItem) => {
    onSelectItem?.(item.id);
  };

  const getItemBadge = (itemId: string): number | string | undefined => {
    if (!counts) return undefined;
    if (itemId === "inbox") {
      return counts.inboxUnread > 0 ? counts.inboxUnread : undefined;
    }
    if (itemId === "drafts") {
      return counts.drafts > 0 ? counts.drafts : undefined;
    }
    if (itemId === "trash") {
      return counts.trash > 0 ? counts.trash : undefined;
    }
    return undefined;
  };

  const isItemBadgeBold = (itemId: string): boolean => {
    return itemId === "inbox" || itemId === "drafts";
  };

  const handleOpenLabelMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    label: MailLabelWithCounts,
  ) => {
    e.stopPropagation();
    if (contextMenu?.label.id === label.id) {
      setContextMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 208;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const left = Math.min(rect.right + 6, viewportW - menuWidth - 12);
    const top = Math.min(rect.top, viewportH - 250);
    setContextMenu({
      label,
      top: Math.max(12, top),
      left: Math.max(12, left),
      showColors: false,
    });
  };

  const handleQuickColorChange = async (
    label: MailLabelWithCounts,
    color: string | null,
  ) => {
    setContextMenu(null);
    try {
      await updateLabelMutation.mutateAsync({
        labelId: label.id,
        payload: { color },
      });
    } catch (err) {
      console.error("Failed to update label color:", err);
    }
  };

  return (
    <>
      <aside
        className={cn(
          "flex flex-col w-60 xl:w-64 bg-[#f6f8fc] dark:bg-[#131314] h-full py-2.5 select-none shrink-0 overflow-y-auto transition-colors",
          className,
        )}
      >
        {/* Compose Button - Material 3 FAB */}
        <div className="px-3 mb-3.5">
          <button
            type="button"
            onClick={onCompose}
            className="inline-flex items-center gap-3.5 px-5 py-3.5 rounded-2xl bg-[#c2e7ff] hover:bg-[#b5dffc] text-[#001d35] dark:bg-[#c2e7ff] dark:hover:bg-[#d3edff] dark:text-[#001d35] text-[14px] font-medium shadow-[0_1px_2px_0_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] hover:shadow-[0_2px_4px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] active:scale-[0.99] transition-all cursor-pointer"
          >
            <ComposePencilIcon size={20} />
            <span>Compose</span>
          </button>
        </div>

        {/* Main Categories Navigation */}
        <nav className="flex flex-col gap-0.5 px-3">
          {MAIL_MENU.map((item) => {
            const isActive = activeId === item.id;
            const Icon =
              isActive && item.activeIcon ? item.activeIcon : item.icon;
            const badge = getItemBadge(item.id) ?? item.badge;
            const badgeBold = isItemBadgeBold(item.id) || item.badgeBold;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className={cn(
                  "group flex items-center h-9 px-3.5 rounded-full text-[13.5px] transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40",
                  isActive
                    ? "bg-[#d3e3fd] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff] font-semibold"
                    : "text-[#1f1f1f] dark:text-[#e3e3e3] font-normal hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c]",
                  badgeBold && !isActive && badge !== undefined
                    ? "font-semibold"
                    : "",
                )}
              >
                <Icon
                  size={18}
                  className={cn(
                    "mr-3.5 shrink-0 transition-colors",
                    isActive
                      ? "text-[#001d35] dark:text-[#c2e7ff]"
                      : "text-[#444746] dark:text-[#c4c7c5] group-hover:text-[#1f1f1f] dark:group-hover:text-white",
                  )}
                  strokeWidth={isActive ? 2.25 : 1.85}
                />
                <span className="truncate">{item.name}</span>

                {badge !== undefined && (
                  <span
                    className={cn(
                      "ml-auto text-xs pl-2 tabular-nums select-none",
                      isActive
                        ? "font-semibold text-[#001d35] dark:text-[#c2e7ff]"
                        : badgeBold
                          ? "font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]"
                          : "font-normal text-[#444746] dark:text-[#c4c7c5]",
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Gmail Labels Section */}
        <div className="mt-5 px-3 flex flex-col">
          <div className="flex items-center justify-between pl-2.5 pr-1.5 py-1.5">
            <button
              type="button"
              onClick={() => setLabelsExpanded((prev) => !prev)}
              aria-expanded={labelsExpanded}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#1f1f1f] dark:text-[#e3e3e3] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] transition-colors cursor-pointer"
            >
              {labelsExpanded ? (
                <ChevronDown className="size-3.5 text-[#444746] dark:text-[#c4c7c5]" />
              ) : (
                <ChevronRight className="size-3.5 text-[#444746] dark:text-[#c4c7c5]" />
              )}
              <span>Labels</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setFormModalState({ isOpen: true, mode: "create", label: null })
              }
              title="Create new label"
              aria-label="Create new label"
              className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
            >
              <Plus className="size-4" />
            </button>
          </div>

          {labelsExpanded && (
            <div className="flex flex-col gap-0.5 mt-0.5">
              {isLabelsLoading ? (
                <div className="px-3.5 py-2 space-y-2">
                  <div className="h-5 w-32 rounded-full bg-[#e1e5ea]/60 dark:bg-[#282a2c] animate-pulse" />
                  <div className="h-5 w-24 rounded-full bg-[#e1e5ea]/60 dark:bg-[#282a2c] animate-pulse" />
                </div>
              ) : labels.length === 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setFormModalState({
                      isOpen: true,
                      mode: "create",
                      label: null,
                    })
                  }
                  className="mx-2 my-1 px-3 py-2 rounded-xl border border-dashed border-[#dadce0] dark:border-[#3c4043] text-xs text-[#5e5e5e] dark:text-[#9aa0a6] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] hover:border-[#0b57d0]/50 transition-colors text-left cursor-pointer"
                >
                  + Create your first label
                </button>
              ) : (
                labels.map((label) => {
                  const categoryKey = makeLabelCategory(label.id);
                  const isActive = activeId === categoryKey;
                  const isMenuOpen = contextMenu?.label.id === label.id;
                  const hasUnread = label.unreadCount > 0;

                  return (
                    <div
                      key={label.id}
                      onClick={() => onSelectItem?.(categoryKey)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectItem?.(categoryKey);
                        }
                      }}
                      className={cn(
                        "group relative flex items-center h-9 pl-3.5 pr-1.5 rounded-full text-[13.5px] transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40",
                        isActive
                          ? "bg-[#d3e3fd] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff] font-semibold"
                          : "text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c]",
                        hasUnread && !isActive ? "font-semibold" : "",
                      )}
                    >
                      <GmailLabelIcon
                        size={18}
                        filled={Boolean(label.color)}
                        style={label.color ? { color: label.color } : undefined}
                        className={cn(
                          "mr-3.5 shrink-0 transition-colors",
                          !label.color &&
                            (isActive
                              ? "text-[#001d35] dark:text-[#c2e7ff]"
                              : "text-[#444746] dark:text-[#c4c7c5]"),
                        )}
                      />

                      <span className="truncate flex-1">{label.name}</span>

                      {/* Right side: unread badge (default) / hover actions */}
                      <div className="ml-1 flex items-center shrink-0">
                        {hasUnread && (
                          <span
                            className={cn(
                              "text-xs px-1.5 tabular-nums select-none",
                              "lg:group-hover:hidden",
                              isMenuOpen && "hidden",
                              isActive
                                ? "font-semibold text-[#001d35] dark:text-[#c2e7ff]"
                                : "font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]",
                            )}
                          >
                            {label.unreadCount}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => handleOpenLabelMenu(e, label)}
                          title={`Options for ${label.name}`}
                          aria-label={`Options for ${label.name}`}
                          className={cn(
                            "p-1 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/10 transition-opacity cursor-pointer",
                            isMenuOpen
                              ? "opacity-100"
                              : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100",
                          )}
                        >
                          <MoreVertical className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Fixed Label Context Menu (avoids sidebar scroll clipping) */}
      {contextMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setContextMenu(null)}
          />
          <div
            style={{ top: contextMenu.top, left: contextMenu.left }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-50 w-52 bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] rounded-xl shadow-xl py-1.5 text-xs text-[#1f1f1f] dark:text-[#e3e3e3] select-none"
          >
            <button
              type="button"
              onClick={() =>
                setContextMenu((prev) =>
                  prev ? { ...prev, showColors: !prev.showColors } : null,
                )
              }
              className="w-full flex items-center justify-between px-3.5 py-2 hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <Palette className="size-3.5 text-[#444746] dark:text-[#c4c7c5]" />
                <span>Label color</span>
              </span>
              <ChevronRight
                className={cn(
                  "size-3.5 text-[#747775] transition-transform",
                  contextMenu.showColors && "rotate-90",
                )}
              />
            </button>

            {contextMenu.showColors && (
              <div className="px-3.5 py-2 border-y border-[#eceef2] dark:border-[#3c4043] bg-[#f8fafd] dark:bg-[#1e1f20]">
                <div className="grid grid-cols-8 gap-1.5 mb-2">
                  {GMAIL_LABEL_COLORS.map((swatch) => {
                    const isCurrent =
                      contextMenu.label.color?.toUpperCase() ===
                      swatch.hex.toUpperCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        aria-label={`Set color ${swatch.name}`}
                        onClick={() =>
                          handleQuickColorChange(contextMenu.label, swatch.hex)
                        }
                        style={{ backgroundColor: swatch.hex }}
                        className={cn(
                          "size-4.5 rounded-full flex items-center justify-center hover:scale-115 transition-transform cursor-pointer",
                          isCurrent &&
                            "ring-2 ring-offset-1 ring-[#0b57d0] dark:ring-[#a8c7fa] dark:ring-offset-[#1e1f20]",
                        )}
                      >
                        {isCurrent && (
                          <Check
                            className="size-2.5 text-white"
                            strokeWidth={3}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickColorChange(contextMenu.label, null)
                  }
                  className="w-full text-left text-[11px] text-[#5e5e5e] dark:text-[#9aa0a6] hover:text-[#1f1f1f] dark:hover:text-white py-0.5 cursor-pointer"
                >
                  Remove color
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                const target = contextMenu.label;
                setContextMenu(null);
                setFormModalState({
                  isOpen: true,
                  mode: "edit",
                  label: target,
                });
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer"
            >
              <Pencil className="size-3.5 text-[#444746] dark:text-[#c4c7c5]" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const target = contextMenu.label;
                setContextMenu(null);
                setDeleteTarget(target);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[#d93025] dark:text-[#f28b82] hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              <span>Remove label</span>
            </button>
          </div>
        </>
      )}

      {/* Create / Edit Label Modal */}
      <LabelFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        label={formModalState.label}
        onClose={() =>
          setFormModalState({ isOpen: false, mode: "create", label: null })
        }
      />

      {/* Delete Label Confirmation Modal */}
      <DeleteLabelModal
        isOpen={Boolean(deleteTarget)}
        label={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={(deletedId) => {
          if (activeId === makeLabelCategory(deletedId)) {
            onSelectItem?.("inbox");
          }
        }}
      />
    </>
  );
};

export default MailSidebar;
