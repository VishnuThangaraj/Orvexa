import React, { useState } from "react";

interface RecurringActionModalProps {
  isOpen: boolean;
  actionType: "edit" | "delete";
  onConfirm: (mode: "SINGLE" | "ALL") => void;
  onCancel: () => void;
}

export const RecurringActionModal: React.FC<RecurringActionModalProps> = ({
  isOpen,
  actionType,
  onConfirm,
  onCancel,
}) => {
  const [selectedMode, setSelectedMode] = useState<"SINGLE" | "ALL">("SINGLE");

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] select-none"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          actionType === "delete"
            ? "Delete recurring event"
            : "Edit recurring event"
        }
        className="w-full max-w-sm bg-white dark:bg-[#1e1f20] rounded-3xl shadow-2xl border border-[#e1e3e1] dark:border-[#303134] p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
          {actionType === "delete"
            ? "Delete recurring event"
            : "Edit recurring event"}
        </h3>

        <div className="space-y-3 py-1">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="radio"
              name="recurringMode"
              checked={selectedMode === "SINGLE"}
              onChange={() => setSelectedMode("SINGLE")}
              className="w-4 h-4 accent-[#0b57d0] dark:accent-[#a8c7fa] cursor-pointer"
            />
            <span className="text-sm text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-[#0b57d0] dark:group-hover:text-[#a8c7fa] transition-colors">
              This event
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="radio"
              name="recurringMode"
              checked={selectedMode === "ALL"}
              onChange={() => setSelectedMode("ALL")}
              className="w-4 h-4 accent-[#0b57d0] dark:accent-[#a8c7fa] cursor-pointer"
            />
            <span className="text-sm text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-[#0b57d0] dark:group-hover:text-[#a8c7fa] transition-colors">
              All events
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#eceef2] dark:border-[#303134]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-1.5 text-sm font-medium text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 rounded-full cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selectedMode)}
            className="px-5 py-1.5 text-sm font-medium text-white dark:text-[#041e49] bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#c2e7ff] rounded-full cursor-pointer shadow-2xs transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecurringActionModal;
