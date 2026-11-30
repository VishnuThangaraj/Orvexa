import React from "react";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
  sublabel?: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerValue: string | number;
  centerLabel: string;
  size?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  centerValue,
  centerLabel,
  size = 148,
}) => {
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);

  let cumulativePercent = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-[#edf2fa] dark:text-white/10"
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value <= 0) return null;
              const pct = seg.value / total;
              const dashLength = pct * circumference;
              const dashOffset = -cumulativePercent * circumference;
              cumulativePercent += pct;

              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap={segments.filter((s) => s.value > 0).length === 1 ? "round" : "butt"}
                  className="transition-all duration-500"
                />
              );
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="text-xl font-semibold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
            {centerValue}
          </span>
          <span className="text-[11px] text-[#444746] dark:text-[#c4c7c5]">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div
              key={seg.label}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-[#1f1f1f] dark:text-[#e3e3e3] font-medium truncate">
                  {seg.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-[#444746] dark:text-[#c4c7c5]">
                <span>{seg.sublabel ?? seg.value.toLocaleString()}</span>
                <span className="text-[11px] opacity-75">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

interface ActivityBarChartProps {
  items: BarDatum[];
}

export const ActivityBarChart: React.FC<ActivityBarChartProps> = ({
  items,
}) => {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const widthPct =
          item.value === 0 ? 0 : Math.max(4, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">
                {item.label}
              </span>
              <span className="font-mono text-[#444746] dark:text-[#c4c7c5]">
                {item.value.toLocaleString()}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#edf2fa] dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
