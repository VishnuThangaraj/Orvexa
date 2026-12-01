import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import CalendarHeader from "../components/CalendarHeader";
import CalendarSidebar from "../components/CalendarSidebar";
import WorkspaceRightSidebar from "@/common/components/WorkspaceRightSidebar";
import CreateEventModal from "../components/CreateEventModal";
import EventDetailsPopover from "../components/EventDetailsPopover";
import DayView from "../components/views/DayView";
import WeekView from "../components/views/WeekView";
import MonthView from "../components/views/MonthView";
import FourDaysView from "../components/views/FourDaysView";
import YearView from "../components/views/YearView";
import ScheduleView from "../components/views/ScheduleView";
import CalendarTasksView from "../components/views/CalendarTasksView";

export const Calendar: React.FC = () => {
  const {
    fetchCalendars,
    fetchSettings,
    fetchEvents,
    fetchTasks,
    view,
    setView,
    nextPeriod,
    prevPeriod,
    goToToday,
    isSidebarOpen,
    setSidebarOpen,
    openCreateModal,
    closeCreateModal,
    setSelectedEvent,
    activeTopTab,
    isLoading,
  } = useCalendarStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Handle URL query parameters for cross-module integration (e.g. Schedule from Orvexa Meet)
  useEffect(() => {
    const isCreate = searchParams.get("create") === "true";
    const meetCode = searchParams.get("code");
    const meetId = searchParams.get("meetId");
    const title = searchParams.get("title");

    if (isCreate) {
      openCreateModal({
        title: title || undefined,
        meetingId: meetId || undefined,
        location: meetCode ? `${window.location.origin}/meet/${meetCode}` : undefined,
      });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, openCreateModal, setSearchParams]);

  useEffect(() => {
    fetchCalendars();
    fetchSettings();
    fetchEvents();
    fetchTasks();
  }, [fetchCalendars, fetchSettings, fetchEvents, fetchTasks]);

  // Global Keyboard Shortcuts (D, W, M, Y, A, X, T, J/N, K/P, C, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in inputs or contenteditable elements
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        if (e.key === "Escape") {
          target.blur();
        }
        return;
      }

      if (e.key === "Escape") {
        setIsMobileSidebarOpen(false);
        setSelectedEvent(null);
        closeCreateModal();
        return;
      }

      const key = e.key.toUpperCase();
      switch (key) {
        case "D":
          e.preventDefault();
          setView("day");
          break;
        case "W":
          e.preventDefault();
          setView("week");
          break;
        case "M":
          e.preventDefault();
          setView("month");
          break;
        case "Y":
          e.preventDefault();
          setView("year");
          break;
        case "A":
          e.preventDefault();
          setView("schedule");
          break;
        case "X":
          e.preventDefault();
          setView("4days");
          break;
        case "T":
          e.preventDefault();
          goToToday();
          break;
        case "J":
        case "N":
          e.preventDefault();
          nextPeriod();
          break;
        case "K":
        case "P":
          e.preventDefault();
          prevPeriod();
          break;
        case "C":
          e.preventDefault();
          openCreateModal();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    setView,
    nextPeriod,
    prevPeriod,
    goToToday,
    openCreateModal,
    closeCreateModal,
    setSelectedEvent,
  ]);

  const handleToggleSidebar = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches
    ) {
      setSidebarOpen((prev) => !prev);
    } else {
      setIsMobileSidebarOpen((prev) => {
        const next = !prev;
        if (next && !isSidebarOpen) {
          setSidebarOpen(true);
        }
        return next;
      });
    }
  };

  const renderActiveView = () => {
    switch (view) {
      case "day":
        return <DayView />;
      case "week":
        return <WeekView />;
      case "month":
        return <MonthView />;
      case "4days":
        return <FourDaysView />;
      case "year":
        return <YearView />;
      case "schedule":
        return <ScheduleView />;
      default:
        return <WeekView />;
    }
  };

  return (
    <div
      role="application"
      aria-label="Orvexa Calendar Application"
      className="relative flex h-full w-full bg-[#f6f8fc] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] overflow-hidden p-2 md:py-2 md:pr-4 md:pl-0 transition-colors select-none"
    >
      {/* Desktop Left Calendar Sidebar */}
      {isSidebarOpen && (
        <div className="hidden lg:flex shrink-0 h-full">
          <CalendarSidebar />
        </div>
      )}

      {/* Mobile Drawer Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative z-50 h-full bg-[#f6f8fc] dark:bg-[#131314] shadow-2xl border-r border-[#e1e3e1] dark:border-[#303134] flex flex-col">
            <div className="flex items-center justify-end px-3 pt-2">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close calendar navigation"
                className="p-2 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <CalendarSidebar
              onActionComplete={() => setIsMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Calendar Surface - Orvexa M3 Rounded Container */}
      <main
        className="flex-1 flex flex-col min-w-0 h-full bg-white dark:bg-[#1e1f20] rounded-2xl border border-[#e1e3e1]/80 dark:border-[#303134] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden relative"
        role="main"
      >
        {/* Integrated Calendar Toolbar */}
        <CalendarHeader onToggleSidebar={handleToggleSidebar} />

        {/* Subtle loading indicator bar matching MailPagination */}
        {isLoading && (
          <div
            role="progressbar"
            aria-label="Loading calendar data"
            className="w-full h-0.5 bg-[#d3e3fd] dark:bg-[#004a77]/40 overflow-hidden shrink-0"
          >
            <div className="h-full bg-[#0b57d0] dark:bg-[#a8c7fa] w-full animate-pulse" />
          </div>
        )}

        {/* Active View Shell */}
        <div
          className="flex-1 w-full min-h-0 overflow-hidden flex flex-col"
          id="calendar-view-container"
        >
          {activeTopTab === "tasks" ? <CalendarTasksView /> : renderActiveView()}
        </div>
      </main>

      {/* Shared Right Workspace Panel & Rail */}
      <WorkspaceRightSidebar />

      {/* Event Details Popover */}
      <EventDetailsPopover />

      {/* Event Creation / Editing Modal */}
      <CreateEventModal />
    </div>
  );
};

export default Calendar;
