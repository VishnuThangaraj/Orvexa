import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  ChevronDown,
  CalendarCheck,
  CheckCircle2,
  Calendar as CalendarIcon,
} from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import MiniCalendar from "./MiniCalendar";
import CalendarChecklist from "./CalendarChecklist";

export interface CalendarSidebarProps {
  onActionComplete?: () => void;
}

export const CalendarSidebar: React.FC<CalendarSidebarProps> = ({
  onActionComplete,
}) => {
  const { openCreateModal, setActiveTopTab } = useCalendarStore();
  const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isCreateDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsCreateDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCreateDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCreateDropdownOpen]);

  return (
    <aside className="flex flex-col w-60 xl:w-64 bg-[#f6f8fc] dark:bg-[#131314] h-full py-2.5 px-3 select-none shrink-0 overflow-y-auto transition-colors">
      <div className="space-y-4">
        {/* + Create M3 FAB matching MailSidebar Compose */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsCreateDropdownOpen((prev) => !prev)}
            aria-expanded={isCreateDropdownOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#c2e7ff] hover:bg-[#b5dffc] text-[#001d35] dark:bg-[#c2e7ff] dark:hover:bg-[#d3edff] dark:text-[#001d35] text-[14px] font-medium shadow-[0_1px_2px_0_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] hover:shadow-[0_2px_4px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] active:scale-[0.99] transition-all cursor-pointer"
          >
            <Plus size={20} className="stroke-[2.25]" />
            <span>Create</span>
            <ChevronDown size={15} className="ml-0.5 opacity-80" />
          </button>

          {isCreateDropdownOpen && (
            <div
              role="menu"
              aria-label="Create calendar item"
              className="absolute left-0 mt-2 w-56 bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] rounded-2xl shadow-xl py-1.5 z-50 text-sm text-[#1f1f1f] dark:text-[#e3e3e3]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsCreateDropdownOpen(false);
                  setActiveTopTab("calendar");
                  openCreateModal({ eventType: "PERSONAL" });
                  onActionComplete?.();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f2f6fc] dark:hover:bg-[#333639] text-left transition-colors cursor-pointer"
              >
                <CalendarIcon
                  size={17}
                  className="text-[#0b57d0] dark:text-[#a8c7fa] shrink-0"
                />
                <span className="font-medium">Event</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsCreateDropdownOpen(false);
                  setActiveTopTab("tasks");
                  onActionComplete?.();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f2f6fc] dark:hover:bg-[#333639] text-left transition-colors cursor-pointer"
              >
                <CheckCircle2
                  size={17}
                  className="text-[#0b57d0] dark:text-[#a8c7fa] shrink-0"
                />
                <span className="font-medium">Task</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsCreateDropdownOpen(false);
                  setActiveTopTab("calendar");
                  openCreateModal({ eventType: "MEETING" });
                  onActionComplete?.();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f2f6fc] dark:hover:bg-[#333639] text-left transition-colors cursor-pointer"
              >
                <CalendarCheck
                  size={17}
                  className="text-[#0b57d0] dark:text-[#a8c7fa] shrink-0"
                />
                <span className="font-medium">Appointment schedule</span>
              </button>
            </div>
          )}
        </div>

        {/* Mini Month Calendar */}
        <MiniCalendar onDateSelect={onActionComplete} />

        {/* Calendar Checklists (My calendars & Other calendars) */}
        <CalendarChecklist />
      </div>
    </aside>
  );
};

export default CalendarSidebar;
