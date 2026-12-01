import React from "react";
import { useCalendarStore } from "../../store/calendar.store";
import { getMiniMonthGrid } from "../../utils/date.utils";
import { cn } from "@/lib/utils";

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

const DAYS_OF_WEEK = ["S", "M", "T", "W", "T", "F", "S"];

export const YearView: React.FC = () => {
  const { selectedDate, setSelectedDate, setView } = useCalendarStore();
  const year = selectedDate.getFullYear();

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setView("day");
  };

  return (
    <div className="flex-1 w-full h-full overflow-y-auto p-4 md:p-8 select-none bg-white dark:bg-[#1e1f20]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 max-w-7xl mx-auto">
        {MONTH_NAMES.map((monthName, monthIdx) => {
          const grid = getMiniMonthGrid(year, monthIdx);

          return (
            <div
              key={monthName}
              className="flex flex-col p-3 rounded-2xl hover:bg-[#f8fafd] dark:hover:bg-[#282a2c]/50 transition-colors"
            >
              {/* Month Name */}
              <h3 className="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3] mb-2 pl-1">
                {monthName}
              </h3>

              {/* Day Initials */}
              <div className="grid grid-cols-7 text-center mb-1">
                {DAYS_OF_WEEK.map((d, i) => (
                  <span
                    key={`${d}-${i}`}
                    className="text-[11px] font-medium text-[#5e5e5e] dark:text-[#9aa0a6] py-0.5"
                  >
                    {d}
                  </span>
                ))}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-y-1 text-center">
                {grid.map((cell, idx) => {
                  const isTodayDate = cell.isToday;

                  return (
                    <button
                      key={`${cell.date.toISOString()}-${idx}`}
                      type="button"
                      onClick={() => handleDateClick(cell.date)}
                      className="w-full aspect-square flex items-center justify-center p-0.5 cursor-pointer focus:outline-none group"
                    >
                      <div
                        className={cn(
                          "w-6 h-6 flex items-center justify-center text-xs rounded-full transition-all",
                          isTodayDate
                            ? "bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-semibold shadow-2xs"
                            : cell.isCurrentMonth
                              ? "text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:bg-[#e1e5ea]/75 dark:group-hover:bg-[#333639]"
                              : "text-[#747775]/60 dark:text-[#747775] group-hover:bg-[#e1e5ea]/60 dark:group-hover:bg-[#333639]",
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
        })}
      </div>
    </div>
  );
};

export default YearView;
