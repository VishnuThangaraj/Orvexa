import React from "react";
import { Calendar as CalendarIcon, Check, MapPin } from "lucide-react";
import { useCalendarStore } from "../../store/calendar.store";
import {
  getEventDateKey,
  getViewRange,
  isToday,
  parseDateKeyToLocal,
  toLocalDateKey,
} from "../../utils/date.utils";
import type { CalendarEvent, CalendarTask } from "../../types/calendar.types";
import { cn } from "@/lib/utils";

export const ScheduleView: React.FC = () => {
  const {
    selectedDate,
    events,
    tasks,
    calendars,
    setSelectedEvent,
    settings,
    toggleTaskCompleted,
    setActiveRightPanelTab,
  } = useCalendarStore();

  const isTasksCalendarVisible = calendars.some(
    (c) => c.systemType === "TASKS" && c.isVisible,
  );

  const scheduleRange = getViewRange(selectedDate, "schedule");
  const rangeStartKey = toLocalDateKey(scheduleRange.start);
  const rangeEndKey = toLocalDateKey(scheduleRange.end);

  // Group events and tasks by date string (YYYY-MM-DD)
  const groupedItems: Record<
    string,
    { events: CalendarEvent[]; tasks: CalendarTask[] }
  > = {};

  for (const event of events) {
    const dateKey = getEventDateKey(event);
    if (dateKey < rangeStartKey || dateKey > rangeEndKey) continue;
    if (!groupedItems[dateKey])
      groupedItems[dateKey] = { events: [], tasks: [] };
    groupedItems[dateKey].events.push(event);
  }

  if (isTasksCalendarVisible) {
    for (const task of tasks) {
      if (!task.dueDate) continue;
      if (task.isCompleted && !settings.showCompletedTasks) continue;
      const dateKey = toLocalDateKey(task.dueDate);
      if (dateKey < rangeStartKey || dateKey > rangeEndKey) continue;
      if (!groupedItems[dateKey])
        groupedItems[dateKey] = { events: [], tasks: [] };
      groupedItems[dateKey].tasks.push(task);
    }
  }

  const sortedDateKeys = Object.keys(groupedItems).sort();

  if (sortedDateKeys.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center select-none bg-white dark:bg-[#1e1f20]">
        <div className="w-12 h-12 rounded-2xl bg-[#edf2fc] dark:bg-[#004a77]/40 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center mb-3">
          <CalendarIcon size={22} />
        </div>
        <p className="text-base font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
          No events or tasks scheduled
        </p>
        <p className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6] mt-1">
          Click "+ Create" or click on any time slot to schedule an event.
        </p>
      </div>
    );
  }

  return (
    <div
      role="feed"
      aria-label="Calendar schedule agenda"
      className="flex-1 w-full h-full overflow-y-auto p-4 md:p-8 select-none bg-white dark:bg-[#1e1f20]"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {sortedDateKeys.map((dateKey) => {
          const dateObj = parseDateKeyToLocal(dateKey);
          const isTodayDate = isToday(dateObj);
          const { events: dayEvents, tasks: dayTasks } = groupedItems[dateKey];

          const dateHeading = dateObj.toLocaleDateString(undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
          });

          return (
            <div
              key={dateKey}
              className="flex flex-col sm:flex-row sm:items-start gap-4 pb-4 border-b border-[#eceef2] dark:border-[#303134]"
            >
              {/* Date Header */}
              <div className="w-40 shrink-0 flex items-center gap-2 pt-1">
                {isTodayDate && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] shrink-0" />
                )}
                <span
                  className={cn(
                    "text-sm",
                    isTodayDate
                      ? "font-semibold text-[#0b57d0] dark:text-[#a8c7fa]"
                      : "font-medium text-[#1f1f1f] dark:text-[#e3e3e3]",
                  )}
                >
                  {dateHeading}
                </span>
              </div>

              {/* Items List (Events + Tasks) */}
              <div className="flex-1 space-y-2">
                {dayEvents.map((event) => {
                  const isHoliday =
                    event.eventType === "HOLIDAY" ||
                    event.calendar?.systemType === "HOLIDAYS";
                  const color = isHoliday
                    ? "#0b8043"
                    : event.color || "#039be5";

                  const timeLabel = event.isAllDay
                    ? "All day"
                    : `${new Date(event.startTime).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })} – ${new Date(event.endTime).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}`;

                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => setSelectedEvent(event)}
                      className="w-full text-left p-3 rounded-2xl border border-[#e1e3e1] dark:border-[#303134] hover:bg-[#f8fafd] dark:hover:bg-[#282a2c] transition-all flex items-start gap-3 cursor-pointer shadow-2xs group"
                    >
                      {/* Color indicator bar */}
                      <div
                        className="w-1.5 h-10 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate group-hover:text-[#0b57d0] dark:group-hover:text-[#a8c7fa] transition-colors">
                            {event.title}
                          </h4>
                          <span className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6] shrink-0">
                            {timeLabel}
                          </span>
                        </div>

                        {event.location && (
                          <p className="text-xs text-[#5e5e5e] dark:text-[#9aa0a6] truncate mt-0.5 flex items-center gap-1">
                            <MapPin size={12} className="shrink-0" />
                            <span className="truncate">{event.location}</span>
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}

                {dayTasks.map((task) => (
                  <div
                    key={`task-${task.id}`}
                    onClick={() => setActiveRightPanelTab("tasks")}
                    className="w-full text-left p-3 rounded-2xl border border-[#d3e3fd] dark:border-[#004a77]/60 bg-[#f2f6fc]/70 dark:bg-[#004a77]/20 hover:bg-[#edf2fc] dark:hover:bg-[#004a77]/35 transition-all flex items-center justify-between gap-3 cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTaskCompleted(task.id, !task.isCompleted);
                        }}
                        aria-label={`Mark "${task.title}" as ${task.isCompleted ? "incomplete" : "complete"}`}
                        className="w-4 h-4 rounded-full border-2 border-[#0b57d0] dark:border-[#a8c7fa] flex items-center justify-center shrink-0 hover:bg-[#d3e3fd] dark:hover:bg-[#004a77]"
                      >
                        {task.isCompleted && (
                          <Check
                            size={11}
                            className="text-[#0b57d0] dark:text-[#a8c7fa] stroke-[3]"
                          />
                        )}
                      </button>
                      <span
                        className={cn(
                          "text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] truncate",
                          task.isCompleted && "line-through opacity-60",
                        )}
                      >
                        {task.title}
                      </span>
                    </div>

                    <span className="text-xs text-[#0b57d0] dark:text-[#a8c7fa] font-medium shrink-0">
                      Task
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ScheduleView;
