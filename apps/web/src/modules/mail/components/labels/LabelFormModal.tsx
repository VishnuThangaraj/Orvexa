import React, { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import {
  GMAIL_LABEL_COLORS,
  getApiErrorMessage,
} from "../../constants/mail.constants";
import { useCreateLabel, useUpdateLabel } from "../../hooks/use-mail.labels";
import type { MailLabelWithCounts } from "../../types";
import MailLabelBadge from "./MailLabelBadge";
import { cn } from "@/lib/utils";

export interface LabelFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  label?: MailLabelWithCounts | null;
  initialName?: string;
  onClose: () => void;
  onSaved?: (savedLabel: MailLabelWithCounts) => void;
}

export const LabelFormModal: React.FC<LabelFormModalProps> = ({
  isOpen,
  mode,
  label,
  initialName = "",
  onClose,
  onSaved,
}) => {
  if (!isOpen) return null;

  return (
    <LabelFormModalContent
      key={`${mode}-${label?.id ?? "new"}-${initialName}`}
      mode={mode}
      label={label}
      initialName={initialName}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
};

interface LabelFormModalContentProps {
  mode: "create" | "edit";
  label?: MailLabelWithCounts | null;
  initialName: string;
  onClose: () => void;
  onSaved?: (savedLabel: MailLabelWithCounts) => void;
}

const LabelFormModalContent: React.FC<LabelFormModalContentProps> = ({
  mode,
  label,
  initialName,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState(
    mode === "edit" && label ? label.name : initialName,
  );
  const [color, setColor] = useState<string | null>(
    mode === "edit" && label
      ? (label.color ?? null)
      : (GMAIL_LABEL_COLORS[9]?.hex ?? "#1A73E8"),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createLabelMutation = useCreateLabel();
  const updateLabelMutation = useUpdateLabel();
  const isSubmitting =
    createLabelMutation.isPending || updateLabelMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  const trimmedName = name.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName) {
      setErrorMessage("Please enter a label name.");
      return;
    }
    if (trimmedName.length > 100) {
      setErrorMessage("Label name must not exceed 100 characters.");
      return;
    }

    setErrorMessage(null);

    try {
      if (mode === "edit" && label) {
        const updated = await updateLabelMutation.mutateAsync({
          labelId: label.id,
          payload: {
            name: trimmedName,
            color,
          },
        });
        onSaved?.(updated);
      } else {
        const created = await createLabelMutation.mutateAsync({
          name: trimmedName,
          color,
        });
        onSaved?.(created);
      }
      onClose();
    } catch (err) {
      setErrorMessage(
        getApiErrorMessage(
          err,
          mode === "edit" ? "Failed to update label" : "Failed to create label",
        ),
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mail-label-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#eceef2] dark:border-[#3c4043]">
          <h2
            id="mail-label-modal-title"
            className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]"
          >
            {mode === "edit" ? "Edit label" : "New label"}
          </h2>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="mail-label-name-input"
              className="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1.5"
            >
              Please enter a new label name:
            </label>
            <input
              id="mail-label-name-input"
              type="text"
              autoFocus
              maxLength={100}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="e.g. Clients, Receipts, Q4 Planning"
              className="w-full px-3.5 py-2 rounded-xl border border-[#dadce0] dark:border-[#444746] bg-white dark:bg-[#1e1f20] text-sm text-[#1f1f1f] dark:text-[#e3e3e3] placeholder:text-[#747775] focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa] focus:ring-2 focus:ring-[#0b57d0]/20"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[#444746] dark:text-[#c4c7c5]">
                Label color
              </span>
              <button
                type="button"
                onClick={() => setColor(null)}
                className={cn(
                  "text-[11px] px-2 py-0.5 rounded-full border transition-colors cursor-pointer",
                  color === null
                    ? "border-[#0b57d0] bg-[#e8f0fe] text-[#0b57d0] dark:border-[#a8c7fa] dark:bg-[#004a77]/60 dark:text-[#c2e7ff] font-medium"
                    : "border-[#dadce0] dark:border-[#444746] text-[#5e5e5e] dark:text-[#9aa0a6] hover:bg-[#f2f6fc] dark:hover:bg-[#333639]",
                )}
              >
                No color
              </button>
            </div>

            <div className="grid grid-cols-8 gap-2">
              {GMAIL_LABEL_COLORS.map((swatch) => {
                const isSelected =
                  color?.toUpperCase() === swatch.hex.toUpperCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    aria-label={`Color ${swatch.name}`}
                    onClick={() => setColor(swatch.hex)}
                    style={{ backgroundColor: swatch.hex }}
                    className={cn(
                      "size-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer",
                      isSelected &&
                        "ring-2 ring-offset-2 ring-[#0b57d0] dark:ring-[#a8c7fa] dark:ring-offset-[#282a2c]",
                    )}
                  >
                    {isSelected && (
                      <Check className="size-3.5 text-white" strokeWidth={3} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Preview */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6]">
              Preview:
            </span>
            <MailLabelBadge
              size="md"
              label={{
                id: label?.id ?? "preview",
                name: trimmedName || "Label name",
                color,
              }}
            />
          </div>

          {errorMessage && (
            <p className="text-xs font-medium text-[#d93025] dark:text-[#f28b82]">
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-[#f2f6fc] dark:hover:bg-[#333639] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !trimmedName}
              className="px-5 py-2 rounded-full text-xs font-medium bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8ab4f8] dark:text-[#062e6f] text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isSubmitting
                ? mode === "edit"
                  ? "Saving..."
                  : "Creating..."
                : mode === "edit"
                  ? "Save"
                  : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LabelFormModal;
