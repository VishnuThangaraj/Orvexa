import React, { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Check, X } from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import type { UserCalendar } from "../types/calendar.types";
import { cn } from "@/lib/utils";

const CALENDAR_COLORS = [
  "#039be5", // Blue
  "#7986cb", // Indigo
  "#33b679", // Green
  "#8e24aa", // Purple
  "#e67c73", // Red
  "#f6bf26", // Yellow
  "#f4511e", // Orange
  "#616161", // Gray
];

interface CalendarSectionProps {
  title: string;
  calendars: UserCalendar[];
  onToggle: (id: string) => void;
  onAddClick?: () => void;
  showAdd?: boolean;
}

const CalendarSection: React.FC<CalendarSectionProps> = ({
  title,
  calendars,
  onToggle,
  onAddClick,
  showAdd = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="py-2 border-t border-[#e1e3e1]/70 dark:border-[#303134]">
      <div className="flex items-center justify-between pl-2 pr-1 py-1">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#1f1f1f] dark:text-[#e3e3e3] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] transition-colors cursor-pointer select-none"
        >
          {isExpanded ? (
            <ChevronDown className="size-3.5 text-[#444746] dark:text-[#c4c7c5]" />
          ) : (
            <ChevronRight className="size-3.5 text-[#444746] dark:text-[#c4c7c5]" />
          )}
          <span>{title}</span>
        </button>

        {showAdd && onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
            title={`Add ${title}`}
            aria-label={`Add ${title}`}
          >
            <Plus className="size-4" />
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="mt-0.5 space-y-0.5">
          {calendars.map((cal) => (
            <button
              key={cal.id}
              type="button"
              onClick={() => onToggle(cal.id)}
              className="w-full flex items-center gap-3 h-9 px-3 rounded-full hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c] cursor-pointer text-left transition-colors"
            >
              {/* Custom Colored Checkbox */}
              <div
                className="w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 transition-colors"
                style={{
                  backgroundColor: cal.isVisible ? cal.color : "transparent",
                  borderColor: cal.color,
                  borderWidth: "2px",
                }}
              >
                {cal.isVisible && (
                  <Check size={11} className="text-white stroke-[3]" />
                )}
              </div>

              <span className="text-[13.5px] text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                {cal.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const CalendarChecklist: React.FC = () => {
  const { calendars, toggleCalendarVisibility, createCalendar } =
    useCalendarStore();
  const [isAddingCalendar, setIsAddingCalendar] = useState(false);
  const [newCalName, setNewCalName] = useState("");
  const [newCalColor, setNewCalColor] = useState(CALENDAR_COLORS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const myCalendars = calendars.filter((c) => c.systemType !== "HOLIDAYS");
  const otherCalendars = calendars.filter((c) => c.systemType === "HOLIDAYS");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCalName.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await createCalendar({
        name: newCalName.trim(),
        color: newCalColor,
      });
      setNewCalName("");
      setIsAddingCalendar(false);
    } catch (err) {
      console.error("Failed to create calendar:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <CalendarSection
        title="My calendars"
        calendars={myCalendars}
        onToggle={toggleCalendarVisibility}
        showAdd={true}
        onAddClick={() => setIsAddingCalendar((prev) => !prev)}
      />

      {/* Inline Create Calendar Form */}
      {isAddingCalendar && (
        <form
          onSubmit={handleCreate}
          className="mx-1 mb-2 p-3 bg-white dark:bg-[#282a2c] rounded-2xl border border-[#dadce0] dark:border-[#3c4043] space-y-2.5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
              New Calendar
            </span>
            <button
              type="button"
              onClick={() => setIsAddingCalendar(false)}
              aria-label="Cancel new calendar"
              className="p-0.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <input
            type="text"
            placeholder="Calendar name"
            value={newCalName}
            onChange={(e) => setNewCalName(e.target.value)}
            autoFocus
            className="w-full text-xs px-3 py-1.5 bg-[#f8fafd] dark:bg-[#1e1f20] border border-[#dadce0] dark:border-[#3c4043] rounded-xl text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#5e5e5e] dark:placeholder-[#9aa0a6] focus:outline-none focus:border-[#0b57d0] dark:focus:border-[#a8c7fa]"
          />

          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-1.5">
              {CALENDAR_COLORS.slice(0, 5).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewCalColor(color)}
                  aria-label={`Select color ${color}`}
                  style={{ backgroundColor: color }}
                  className={cn(
                    "w-4 h-4 rounded-full cursor-pointer transition-transform",
                    newCalColor === color
                      ? "ring-2 ring-offset-1 ring-[#0b57d0] dark:ring-[#a8c7fa] dark:ring-offset-[#282a2c] scale-110"
                      : "hover:scale-105",
                  )}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !newCalName.trim()}
              className="px-3 py-1 bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#c2e7ff] disabled:opacity-50 text-white dark:text-[#041e49] text-xs font-medium rounded-full transition-colors cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <CalendarSection
        title="Other calendars"
        calendars={otherCalendars}
        onToggle={toggleCalendarVisibility}
        showAdd={false}
      />
    </div>
  );
};

export default CalendarChecklist;
