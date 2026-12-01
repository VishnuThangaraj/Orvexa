import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import type { CalendarView } from "../types/calendar.types";
import { cn } from "@/lib/utils";

interface ViewOption {
  id: CalendarView;
  label: string;
  shortcut: string;
}

const VIEW_OPTIONS: ViewOption[] = [
  { id: "day", label: "Day", shortcut: "D" },
  { id: "week", label: "Week", shortcut: "W" },
  { id: "month", label: "Month", shortcut: "M" },
  { id: "year", label: "Year", shortcut: "Y" },
  { id: "schedule", label: "Schedule", shortcut: "A" },
  { id: "4days", label: "4 days", shortcut: "X" },
];

export const ViewSwitcherDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { view, setView, settings, toggleSetting } = useCalendarStore();

  const currentOption =
    VIEW_OPTIONS.find((opt) => opt.id === view) || VIEW_OPTIONS[1];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={cn(
          "inline-flex items-center justify-between gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0]/40",
          isOpen
            ? "bg-[#d3e3fd] text-[#001d35] border-transparent dark:bg-[#004a77] dark:text-[#c2e7ff]"
            : "text-[#1f1f1f] dark:text-[#e3e3e3] bg-white dark:bg-[#1e1f20] border-[#dadce0] dark:border-[#3c4043] hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c]",
        )}
      >
        <span>{currentOption.label}</span>
        <ChevronDown
          size={14}
          className="text-[#444746] dark:text-[#c4c7c5]"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Calendar view options"
          className="absolute right-0 mt-1.5 w-56 origin-top-right bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] rounded-2xl shadow-xl py-1.5 z-50 text-sm text-[#1f1f1f] dark:text-[#e3e3e3]"
        >
          {/* View choices */}
          <div className="px-1.5 py-0.5 space-y-0.5">
            {VIEW_OPTIONS.map((opt) => {
              const isSelected = opt.id === view;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setView(opt.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[#d3e3fd] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff] font-medium"
                      : "hover:bg-[#f2f6fc] dark:hover:bg-[#333639]",
                  )}
                >
                  <span className="text-[13.5px]">{opt.label}</span>
                  <span
                    className={cn(
                      "text-xs font-mono tracking-wider",
                      isSelected
                        ? "text-[#001d35]/70 dark:text-[#c2e7ff]/80"
                        : "text-[#5e5e5e] dark:text-[#9aa0a6]",
                    )}
                  >
                    {opt.shortcut}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#eceef2] dark:border-[#3c4043] my-1.5" />

          {/* Settings toggles */}
          <div className="px-1.5 py-0.5 space-y-0.5">
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={settings.showWeekends}
              onClick={() => toggleSetting("showWeekends")}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-[#f2f6fc] dark:hover:bg-[#333639] transition-colors cursor-pointer"
            >
              <div className="w-4 flex items-center justify-center shrink-0">
                {settings.showWeekends && (
                  <Check
                    size={16}
                    className="text-[#0b57d0] dark:text-[#a8c7fa]"
                  />
                )}
              </div>
              <span className="text-[13.5px]">Show weekends</span>
            </button>

            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={settings.showDeclinedEvents}
              onClick={() => toggleSetting("showDeclinedEvents")}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-[#f2f6fc] dark:hover:bg-[#333639] transition-colors cursor-pointer"
            >
              <div className="w-4 flex items-center justify-center shrink-0">
                {settings.showDeclinedEvents && (
                  <Check
                    size={16}
                    className="text-[#0b57d0] dark:text-[#a8c7fa]"
                  />
                )}
              </div>
              <span className="text-[13.5px]">Show declined events</span>
            </button>

            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={settings.showCompletedTasks}
              onClick={() => toggleSetting("showCompletedTasks")}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-[#f2f6fc] dark:hover:bg-[#333639] transition-colors cursor-pointer"
            >
              <div className="w-4 flex items-center justify-center shrink-0">
                {settings.showCompletedTasks && (
                  <Check
                    size={16}
                    className="text-[#0b57d0] dark:text-[#a8c7fa]"
                  />
                )}
              </div>
              <span className="text-[13.5px]">Show completed tasks</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewSwitcherDropdown;
