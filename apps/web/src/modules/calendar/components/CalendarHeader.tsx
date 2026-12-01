import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  ChevronLeft,
  ChevronRight,
  Search,
  Settings,
  Calendar as CalendarIcon,
  CheckCircle2,
  Check,
  X,
} from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import { formatPeriodTitle } from "../utils/date.utils";
import ViewSwitcherDropdown from "./ViewSwitcherDropdown";
import { cn } from "@/lib/utils";

export interface CalendarHeaderProps {
  onToggleSidebar?: () => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  onToggleSidebar,
}) => {
  const {
    selectedDate,
    view,
    setSidebarOpen,
    nextPeriod,
    prevPeriod,
    goToToday,
    searchQuery,
    setSearchQuery,
    activeTopTab,
    setActiveTopTab,
    settings,
    toggleSetting,
  } = useCalendarStore();

  const [isSearching, setIsSearching] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  const title = formatPeriodTitle(selectedDate, view);

  useEffect(() => {
    if (!isSettingsOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setIsSettingsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSettingsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSettingsOpen]);

  const handleSidebarToggle = () => {
    if (onToggleSidebar) {
      onToggleSidebar();
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const preferenceItems: Array<{
    key: "showWeekends" | "showDeclinedEvents" | "showCompletedTasks";
    label: string;
    checked: boolean;
  }> = [
    {
      key: "showWeekends",
      label: "Show weekends",
      checked: settings.showWeekends,
    },
    {
      key: "showDeclinedEvents",
      label: "Show declined events",
      checked: settings.showDeclinedEvents,
    },
    {
      key: "showCompletedTasks",
      label: "Show completed tasks",
      checked: settings.showCompletedTasks,
    },
  ];

  return (
    <header className="min-h-13 w-full bg-white dark:bg-[#1e1f20] border-b border-[#eceef2] dark:border-[#303134] px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 select-none shrink-0 z-30 transition-colors">
      {/* Left Section: Sidebar Toggle, Today, Navigation Arrows, Period Title */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
        <button
          type="button"
          onClick={handleSidebarToggle}
          className="p-2 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c] transition-colors cursor-pointer shrink-0"
          title="Toggle calendar sidebar"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>

        {activeTopTab === "calendar" ? (
          <>
            <button
              type="button"
              onClick={goToToday}
              className="px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] bg-white dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-full hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c] transition-colors cursor-pointer shrink-0"
            >
              Today
            </button>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={prevPeriod}
                className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
                title="Previous period"
                aria-label="Previous period"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={nextPeriod}
                className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
                title="Next period"
                aria-label="Next period"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <h1 className="text-base sm:text-lg font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate pl-0.5">
              {title}
            </h1>
          </>
        ) : (
          <h1 className="text-base sm:text-lg font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate pl-1">
            Tasks
          </h1>
        )}
      </div>

      {/* Right Section: Search, Settings Popover, View Switcher, Calendar/Tasks Toggle */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {activeTopTab === "calendar" && (
          <div className="relative flex items-center">
            {isSearching || searchQuery ? (
              <div className="relative flex items-center">
                <Search
                  size={15}
                  className="absolute left-3 text-[#5e5e5e] dark:text-[#9aa0a6] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events..."
                  aria-label="Search calendar events"
                  autoFocus
                  className="w-40 sm:w-56 pl-8.5 pr-7 py-1.5 text-xs sm:text-sm bg-[#edf2fc] dark:bg-[#282a2c] border border-transparent rounded-full focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa] focus:bg-white dark:focus:bg-[#1e1f20] transition-all text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#5e5e5e] dark:placeholder-[#9aa0a6]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearching(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#5e5e5e] dark:text-[#9aa0a6] cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsSearching(true)}
                className="p-2 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
                title="Search events"
                aria-label="Search events"
              >
                <Search size={18} />
              </button>
            )}
          </div>
        )}

        {/* Quick Preferences Popover */}
        <div className="relative" ref={settingsRef}>
          <button
            type="button"
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            aria-expanded={isSettingsOpen}
            aria-haspopup="menu"
            className={cn(
              "p-2 rounded-full transition-colors cursor-pointer flex items-center justify-center",
              isSettingsOpen
                ? "bg-[#d3e3fd] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff]"
                : "text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#f2f6fc] dark:hover:bg-[#282a2c]",
            )}
            title="Calendar preferences"
            aria-label="Calendar preferences"
          >
            <Settings size={18} />
          </button>

          {isSettingsOpen && (
            <div
              role="menu"
              aria-label="Calendar preferences"
              className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#282a2c] border border-[#e1e3e1] dark:border-[#3c4043] rounded-2xl shadow-xl py-2 z-50 text-sm text-[#1f1f1f] dark:text-[#e3e3e3]"
            >
              <div className="px-4 py-1.5 flex items-center justify-between border-b border-[#eceef2] dark:border-[#3c4043] mb-1">
                <span className="text-xs font-semibold text-[#5e5e5e] dark:text-[#9aa0a6] uppercase tracking-wider">
                  Preferences
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#f2f6fc] dark:bg-[#1e1f20] text-[#444746] dark:text-[#c4c7c5]">
                  {settings.timezone}
                </span>
              </div>

              {preferenceItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={item.checked}
                  onClick={() => toggleSetting(item.key)}
                  className="w-full flex items-center justify-between px-4 py-2 text-left hover:bg-[#f2f6fc] dark:hover:bg-[#333639] transition-colors cursor-pointer"
                >
                  <span className="text-[13px]">{item.label}</span>
                  <span
                    className={cn(
                      "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors",
                      item.checked
                        ? "bg-[#0b57d0] border-[#0b57d0] dark:bg-[#a8c7fa] dark:border-[#a8c7fa] text-white dark:text-[#041e49]"
                        : "border-[#747775] dark:border-[#8e918f]",
                    )}
                  >
                    {item.checked && <Check size={12} strokeWidth={3} />}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* View Switcher Dropdown */}
        {activeTopTab === "calendar" && (
          <div className="ml-0.5">
            <ViewSwitcherDropdown />
          </div>
        )}

        {/* Calendar / Tasks Toggle Segmented Capsule */}
        <div className="flex items-center bg-[#f2f6fc] dark:bg-[#282a2c] p-0.5 rounded-full border border-[#e1e3e1] dark:border-[#3c4043] ml-0.5">
          <button
            type="button"
            onClick={() => setActiveTopTab("calendar")}
            aria-pressed={activeTopTab === "calendar"}
            className={cn(
              "p-1.5 rounded-full transition-all cursor-pointer",
              activeTopTab === "calendar"
                ? "bg-[#d3e3fd] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff] shadow-2xs"
                : "text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white",
            )}
            title="Calendar view"
            aria-label="Calendar view"
          >
            <CalendarIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => setActiveTopTab("tasks")}
            aria-pressed={activeTopTab === "tasks"}
            className={cn(
              "p-1.5 rounded-full transition-all cursor-pointer",
              activeTopTab === "tasks"
                ? "bg-[#d3e3fd] text-[#001d35] dark:bg-[#004a77] dark:text-[#c2e7ff] shadow-2xs"
                : "text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white",
            )}
            title="Tasks view"
            aria-label="Tasks view"
          >
            <CheckCircle2 size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default CalendarHeader;
