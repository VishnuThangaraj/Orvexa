import React, { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useLabels } from "../../hooks/use-mail.labels";
import type { MailLabelWithCounts } from "../../types";
import { GmailLabelIcon } from "../MailIcons";
import LabelFormModal from "./LabelFormModal";
import { cn } from "@/lib/utils";

type TriState = "checked" | "indeterminate" | "unchecked";

export interface LabelPickerPopoverProps {
  mode: "label" | "move";
  targetLabelSets?: Array<Set<string>>;
  isSubmitting?: boolean;
  onApplyLabels?: (changes: {
    addLabelIds: string[];
    removeLabelIds: string[];
  }) => Promise<void> | void;
  onMoveToLabel?: (label: MailLabelWithCounts) => Promise<void> | void;
  onMoveToTrash?: () => Promise<void> | void;
  onClose: () => void;
  className?: string;
}

const computeInitialStates = (
  labels: MailLabelWithCounts[],
  targetLabelSets: Array<Set<string>>,
): Record<string, TriState> => {
  const result: Record<string, TriState> = {};
  const totalTargets = targetLabelSets.length;

  for (const label of labels) {
    if (totalTargets === 0) {
      result[label.id] = "unchecked";
      continue;
    }
    const matchCount = targetLabelSets.filter((s) => s.has(label.id)).length;
    if (matchCount === totalTargets) {
      result[label.id] = "checked";
    } else if (matchCount > 0) {
      result[label.id] = "indeterminate";
    } else {
      result[label.id] = "unchecked";
    }
  }
  return result;
};

export const LabelPickerPopover: React.FC<LabelPickerPopoverProps> = ({
  mode,
  targetLabelSets = [],
  isSubmitting = false,
  onApplyLabels,
  onMoveToLabel,
  onMoveToTrash,
  onClose,
  className,
}) => {
  const { data: labels = [], isLoading } = useLabels();
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [draftOverrides, setDraftOverrides] = useState<
    Record<string, TriState>
  >({});

  const initialStates = useMemo(
    () => computeInitialStates(labels, targetLabelSets),
    [labels, targetLabelSets],
  );

  const effectiveStates = useMemo(() => {
    const merged: Record<string, TriState> = { ...initialStates };
    for (const [id, state] of Object.entries(draftOverrides)) {
      merged[id] = state;
    }
    return merged;
  }, [initialStates, draftOverrides]);

  const filteredLabels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return labels;
    return labels.filter((l) => l.name.toLowerCase().includes(q));
  }, [labels, search]);

  const pendingChanges = useMemo(() => {
    const addLabelIds: string[] = [];
    const removeLabelIds: string[] = [];

    for (const label of labels) {
      const initial = initialStates[label.id] ?? "unchecked";
      const current = effectiveStates[label.id] ?? "unchecked";
      if (current === initial) continue;

      if (current === "checked") {
        addLabelIds.push(label.id);
      } else if (current === "unchecked") {
        removeLabelIds.push(label.id);
      }
    }

    return { addLabelIds, removeLabelIds };
  }, [labels, initialStates, effectiveStates]);

  const hasChanges =
    pendingChanges.addLabelIds.length > 0 ||
    pendingChanges.removeLabelIds.length > 0;

  const handleToggleLabel = (labelId: string) => {
    const current = effectiveStates[labelId] ?? "unchecked";
    const next: TriState = current === "checked" ? "unchecked" : "checked";
    setDraftOverrides((prev) => ({
      ...prev,
      [labelId]: next,
    }));
  };

  const handleApply = async () => {
    if (!hasChanges) {
      onClose();
      return;
    }
    await onApplyLabels?.(pendingChanges);
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-20"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "absolute left-0 top-10 z-30 w-64 bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] rounded-xl shadow-xl py-2 text-xs text-[#1f1f1f] dark:text-[#e3e3e3] select-none",
          className,
        )}
      >
        <div className="px-3.5 pb-1.5 font-medium text-[12.5px] text-[#1f1f1f] dark:text-[#e3e3e3]">
          {mode === "label" ? "Label as:" : "Move to:"}
        </div>

        {/* Search Input */}
        <div className="px-3 pb-2 border-b border-[#eceef2] dark:border-[#3c4043]">
          <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#f6f8fc] dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] focus-within:border-[#0b57d0] dark:focus-within:border-[#a8c7fa]">
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search labels"
              className="w-full bg-transparent text-xs outline-none text-[#1f1f1f] dark:text-[#e3e3e3] placeholder:text-[#747775]"
            />
            <Search className="size-3.5 text-[#747775] shrink-0" />
          </div>
        </div>

        {/* Label List */}
        <div className="max-h-56 overflow-y-auto py-1">
          {isLoading ? (
            <div className="px-3.5 py-3 text-center text-[#5e5e5e] dark:text-[#9aa0a6]">
              Loading labels...
            </div>
          ) : filteredLabels.length === 0 ? (
            <div className="px-3.5 py-3 text-center text-[#5e5e5e] dark:text-[#9aa0a6]">
              {labels.length === 0
                ? "No labels yet"
                : `No labels matching "${search.trim()}"`}
            </div>
          ) : mode === "label" ? (
            filteredLabels.map((label) => {
              const state = effectiveStates[label.id] ?? "unchecked";
              return (
                <div
                  key={label.id}
                  onClick={() => !isSubmitting && handleToggleLabel(label.id)}
                  className="flex items-center gap-2.5 px-3.5 py-1.5 hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer transition-colors"
                >
                  <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      size="sm"
                      checked={state === "checked"}
                      indeterminate={state === "indeterminate"}
                      disabled={isSubmitting}
                      onCheckedChange={() => handleToggleLabel(label.id)}
                    />
                  </div>
                  <GmailLabelIcon
                    size={15}
                    filled={Boolean(label.color)}
                    style={label.color ? { color: label.color } : undefined}
                    className={cn(
                      !label.color && "text-[#5f6368] dark:text-[#9aa0a6]",
                    )}
                  />
                  <span className="truncate flex-1 text-[12.5px]">
                    {label.name}
                  </span>
                </div>
              );
            })
          ) : (
            filteredLabels.map((label) => (
              <button
                key={label.id}
                type="button"
                disabled={isSubmitting}
                onClick={async () => {
                  await onMoveToLabel?.(label);
                  onClose();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer transition-colors disabled:opacity-50"
              >
                <GmailLabelIcon
                  size={15}
                  filled={Boolean(label.color)}
                  style={label.color ? { color: label.color } : undefined}
                  className={cn(
                    !label.color && "text-[#5f6368] dark:text-[#9aa0a6]",
                  )}
                />
                <span className="truncate flex-1 text-[12.5px]">
                  {label.name}
                </span>
              </button>
            ))
          )}

          {mode === "move" && onMoveToTrash && (
            <>
              <div className="my-1 border-t border-[#eceef2] dark:border-[#3c4043]" />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={async () => {
                  await onMoveToTrash();
                  onClose();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[#d93025] dark:text-[#f28b82] hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer transition-colors disabled:opacity-50"
              >
                <Trash2 className="size-3.5 shrink-0" />
                <span className="text-[12.5px]">Trash</span>
              </button>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-[#eceef2] dark:border-[#3c4043] pt-1.5 mt-1 px-2 flex flex-col gap-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[12.5px] text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#f2f6fc] dark:hover:bg-[#333639] cursor-pointer transition-colors"
          >
            <Plus className="size-3.5 text-[#0b57d0] dark:text-[#a8c7fa]" />
            <span>Create new</span>
          </button>

          {mode === "label" && hasChanges && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleApply}
              className="w-full py-1.5 rounded-lg bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] dark:text-[#062e6f] text-white font-medium text-[12.5px] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Applying..." : "Apply"}
            </button>
          )}
        </div>
      </div>

      <LabelFormModal
        isOpen={isCreateModalOpen}
        mode="create"
        initialName={search.trim()}
        onClose={() => setIsCreateModalOpen(false)}
        onSaved={async (created) => {
          if (mode === "label") {
            setDraftOverrides((prev) => ({
              ...prev,
              [created.id]: "checked",
            }));
          } else {
            await onMoveToLabel?.(created);
            onClose();
          }
        }}
      />
    </>
  );
};

export default LabelPickerPopover;
