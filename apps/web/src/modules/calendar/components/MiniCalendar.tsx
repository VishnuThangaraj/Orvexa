import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCalendarStore } from "../store/calendar.store";
import { getMiniMonthGrid, isSameDay } from "../utils/date.utils";
import { cn } from "@/lib/utils";

const DAYS_OF_WEEK = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export interface MiniCalendarProps {
  onDateSelect?: () => void;
}

export const MiniCalendar: React.FC<MiniCalendarProps> = ({ onDateSelect }) => {
  const { selectedDate, setSelectedDate, setActiveTopTab } = useCalendarStore();

  const selectedTime = selectedDate.getTime();
  const [viewState, setViewState] = useState<{
    year: number;
    month: number;
    anchorTime: number;
  }>(() => ({
    year: selectedDate.getFullYear(),
    month: selectedDate.getMonth(),
    anchorTime: selectedTime,
  }));

  // Sync displayed month/year when selectedDate changes externally (Today / toolbar arrows)
  if (viewState.anchorTime !== selectedTime) {
    setViewState({
      year: selectedDate.getFullYear(),
      month: selectedDate.getMonth(),
      anchorTime: selectedTime,
    });
  }

  const currentYear = viewState.year;
  const currentMonth = viewState.month;

  const handlePrevMonth = () => {
    setViewState((prev) =>
      prev.month === 0
        ? { ...prev, month: 11, year: prev.year - 1 }
        : { ...prev, month: prev.month - 1 },
    );
  };

  const handleNextMonth = () => {
    setViewState((prev) =>
      prev.month === 11
        ? { ...prev, month: 0, year: prev.year + 1 }
        : { ...prev, month: prev.month + 1 },
    );
  };

  const grid = getMiniMonthGrid(currentYear, currentMonth);

  return (
    <div className="w-full px-1 py-1 select-none">
      {/* Month & Year header with navigation arrows */}
      <div className="flex items-center justify-between py-1 px-1.5">
        <span className="text-[13.5px] font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
          {MONTH_NAMES[currentMonth]} {currentYear}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
            title="Previous month"
            aria-label="Previous month"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-full text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c] transition-colors cursor-pointer"
            title="Next month"
            aria-label="Next month"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 text-center mb-1">
        {DAYS_OF_WEEK.map((day, idx) => (
          <span
            key={`${day}-${idx}`}
            className="text-[11px] font-medium text-[#5e5e5e] dark:text-[#9aa0a6] py-1"
          >
            {day}
          </span>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {grid.map((cell, idx) => {
          const isSelected = isSameDay(cell.date, selectedDate);
          const isTodayDate = cell.isToday;

          return (
            <button
              key={`${cell.date.toISOString()}-${idx}`}
              type="button"
              onClick={() => {
                setActiveTopTab("calendar");
                setSelectedDate(cell.date);
                onDateSelect?.();
              }}
              className="w-full aspect-square flex items-center justify-center p-0.5 cursor-pointer focus:outline-none"
            >
              <div
                className={cn(
                  "w-7 h-7 flex items-center justify-center text-xs rounded-full transition-colors",
                  isTodayDate
                    ? "bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-semibold shadow-2xs"
                    : isSelected
                      ? "bg-[#d3e3fd] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] font-semibold"
                      : cell.isCurrentMonth
                        ? "text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#e1e5ea]/75 dark:hover:bg-[#282a2c]"
                        : "text-[#747775] dark:text-[#747775] hover:bg-[#e1e5ea]/60 dark:hover:bg-[#282a2c]",
                )}
              >
                {cell.dayNumber}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MiniCalendar;
