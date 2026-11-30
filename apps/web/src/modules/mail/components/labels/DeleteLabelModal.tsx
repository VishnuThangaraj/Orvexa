import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getApiErrorMessage } from "../../constants/mail.constants";
import { useDeleteLabel } from "../../hooks/use-mail.labels";
import type { MailLabelWithCounts } from "../../types";

export interface DeleteLabelModalProps {
  isOpen: boolean;
  label: MailLabelWithCounts | null;
  onClose: () => void;
  onDeleted?: (deletedLabelId: string) => void;
}

export const DeleteLabelModal: React.FC<DeleteLabelModalProps> = ({
  isOpen,
  label,
  onClose,
  onDeleted,
}) => {
  if (!isOpen || !label) return null;

  return (
    <DeleteLabelModalContent
      key={label.id}
      label={label}
      onClose={onClose}
      onDeleted={onDeleted}
    />
  );
};

interface DeleteLabelModalContentProps {
  label: MailLabelWithCounts;
  onClose: () => void;
  onDeleted?: (deletedLabelId: string) => void;
}

const DeleteLabelModalContent: React.FC<DeleteLabelModalContentProps> = ({
  label,
  onClose,
  onDeleted,
}) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deleteLabelMutation = useDeleteLabel();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleteLabelMutation.isPending) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteLabelMutation.isPending, onClose]);

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      await deleteLabelMutation.mutateAsync(label.id);
      onDeleted?.(label.id);
      onClose();
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, "Failed to delete label"));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4"
      onClick={() => !deleteLabelMutation.isPending && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mail-delete-label-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#eceef2] dark:border-[#3c4043]">
          <h2
            id="mail-delete-label-title"
            className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]"
          >
            Remove label
          </h2>
          <button
            type="button"
            disabled={deleteLabelMutation.isPending}
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-[13.5px] leading-relaxed text-[#444746] dark:text-[#c4c7c5]">
            Delete the label{" "}
            <span className="font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]">
              &ldquo;{label.name}&rdquo;
            </span>
            ? Conversations with this label won&apos;t be deleted, only the
            label itself.
          </p>

          {errorMessage && (
            <p className="text-xs font-medium text-[#d93025] dark:text-[#f28b82]">
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={deleteLabelMutation.isPending}
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-[#f2f6fc] dark:hover:bg-[#333639] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteLabelMutation.isPending}
              onClick={handleDelete}
              className="px-5 py-2 rounded-full text-xs font-medium bg-[#d93025] hover:bg-[#b3261e] dark:bg-[#f28b82] dark:hover:bg-[#ee675c] dark:text-[#3c0b09] text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              {deleteLabelMutation.isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteLabelModal;
