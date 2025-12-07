"use client";

import { HeatmapCell } from "../atoms/HeatmapCell";
import { CalendarHeartIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface HeatmapData {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface TileHeatmapProps {
  data?: HeatmapData[]; // optional - will fetch if not provided
  onClick?: () => void;
  className?: string;
  apiEndpoint?: string; // e.g. /api/heatmap
}

export const TileHeatmap = ({
  data = [],
  onClick,
  className = "",
  apiEndpoint = "/api/heatmap",
}: TileHeatmapProps) => {
  const [remoteData, setRemoteData] = useState<HeatmapData[] | null>(
    data.length ? data : null
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  // fetch if no data passed
  useEffect(() => {
    if (remoteData !== null) return;
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(apiEndpoint);
        if (!res.ok) throw new Error("Failed to load heatmap");
        const json = await res.json();
        if (mounted) setRemoteData(json.data || []);
      } catch (err) {
        console.error(err);
        if (mounted) setRemoteData([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [apiEndpoint, remoteData]);

  const fullData = remoteData ?? data;

  // Prepare 53 weeks view (same as before) but based on fullData
  const weeks: HeatmapData[][] = [];
  const totalCells = 53 * 7;
  const paddedData = [...(fullData || [])];

  while (paddedData.length < totalCells) {
    paddedData.unshift({ date: "", count: 0, level: 0 });
  }

  for (let i = 0; i < paddedData.length; i += 7) {
    weeks.push(paddedData.slice(i, i + 7));
  }

  const totalContributions = (fullData || []).reduce(
    (sum, day) => sum + (day.count || 0),
    0
  );

  // Helper: build last 12 months list
  const monthsList = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      months.push({
        key,
        label: d.toLocaleString("default", { month: "short", year: "numeric" }),
        dateObj: d,
      });
    }
    return months.reverse(); // oldest -> newest
  }, []);

  // Compute contributions for selected month
  const selectedMonthStats = useMemo(() => {
    if (!fullData) return null;
    const [y, m] = selectedMonth.split("-").map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0); // last day of month
    const daysInMonth = end.getDate();

    const monthEntries = fullData.filter((d) => {
      if (!d.date) return false;
      const dt = new Date(d.date);
      return (
        dt.getFullYear() === start.getFullYear() &&
        dt.getMonth() === start.getMonth()
      );
    });

    const total = monthEntries.reduce((s, e) => s + e.count, 0);
    const activeDays = monthEntries.filter((d) => d.count > 0).length;
    const avgPerDay = daysInMonth ? +(total / daysInMonth).toFixed(2) : 0;
    const activeDaysPercent = daysInMonth
      ? Math.round((activeDays / daysInMonth) * 100)
      : 0;

    return {
      monthKey: selectedMonth,
      total,
      daysInMonth,
      activeDays,
      avgPerDay,
      activeDaysPercent,
      entries: monthEntries,
    };
  }, [fullData, selectedMonth]);

  // Make month labels clickable in the header - map weeks position to month
  const getMonthLabels = () => {
    const labels = [];
    const monthsData = [];

    for (let weekIndex = 0; weekIndex < 53; weekIndex += 4) {
      const monthIndex = Math.floor(weekIndex / 4.3);
      const date = new Date();
      date.setMonth(date.getMonth() - (12 - monthIndex));
      if (monthIndex < 12) {
        monthsData.push({
          label: date.toLocaleDateString("en-US", { month: "short" }),
          position: weekIndex,
          key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
            2,
            "0"
          )}`,
        });
      }
    }

    return monthsData;
  };

  // Click handler for a day cell (optional)
  const handleDayClick = (d: HeatmapData) => {
    // could open modal or show tooltip; for now just log
    if (!d?.date) return;
    console.log("day", d);
  };

  return (
    <div
      className={`p-4 md:p-6 rounded-2xl bg-card border border-border shadow-lg hover:shadow-xl transition-all duration-300 ${
        onClick ? " hover:border-primary/20" : ""
      } ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4 md:mb-6 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <CalendarHeartIcon className="h-5 w-5 text-primary" />
          <h2 className="text-base md:text-lg font-semibold">
            Activity Heatmap
          </h2>
        </div>

        <div className="text-right">
          <div className="text-sm font-medium">
            {totalContributions} contributions
          </div>
          <div className="text-xs text-muted-foreground">in the last year</div>
        </div>
      </div>

      {/* Controls: month selector + summary */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">Month:</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-sm rounded px-2 py-1 border border-border bg-card"
          >
            {monthsList.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="text-right">
          {selectedMonthStats ? (
            <div className="text-xs">
              <div className="font-medium">
                {selectedMonthStats.total} contributions
              </div>
              <div className="text-muted-foreground">
                Active {selectedMonthStats.activeDays}/
                {selectedMonthStats.daysInMonth} days
              </div>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground">Loading...</div>
          )}
        </div>
      </div>

      {/* GitHub-style heatmap grid */}
      <div className="relative">
        {/* Month labels positioned above the grid */}
        <div className="relative h-4 mb-1">
          {getMonthLabels().map((month, i) => (
            <button
              key={i}
              onClick={() => setSelectedMonth(month.key)}
              className={`absolute text-[10px] ${
                selectedMonth.startsWith(month.key.slice(0, 7))
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground"
              }`}
              style={{ left: `${month.position * 12}px` }}
              title={month.label}
            >
              {month.label}
            </button>
          ))}
        </div>

        <div className="flex gap-[2px] p-4 overflow-auto scrollbar-hide">
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-[2px]">
              {week.map((day, dayIdx) => {
                const d = day;
                // if this day belongs to selected month, apply a ring class for visibility
                const isInSelectedMonth =
                  d?.date && d.date.startsWith(selectedMonth);
                return (
                  <div
                    key={`${weekIdx}-${dayIdx}`}
                    onClick={() => handleDayClick(d)}
                    className={
                      isInSelectedMonth
                        ? "ring-1 ring-primary/30 rounded-sm"
                        : ""
                    }
                  >
                    <HeatmapCell
                      level={d.level}
                      date={d.date}
                      count={d.count}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend and stats */}
      <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-[2px] mx-2">
            <HeatmapCell level={0} count={0} />
            <HeatmapCell level={1} count={1} />
            <HeatmapCell level={2} count={3} />
            <HeatmapCell level={3} count={6} />
            <HeatmapCell level={4} count={10} />
          </div>
          <span>More</span>
        </div>

        {fullData.length > 0 && (
          <div className="text-xs text-muted-foreground">
            Streak:{" "}
            <span className="font-medium text-foreground">
              {getCurrentStreak(fullData)}
            </span>{" "}
            days
          </div>
        )}
      </div>

      {/* Activity summary with progress bar for selected month */}
      {selectedMonthStats && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-muted-foreground">
              {selectedMonthStats.activeDays} active days — avg{" "}
              {selectedMonthStats.avgPerDay}/day
            </span>
            <span className="text-muted-foreground">
              Most active: {Math.max(...fullData.map((d) => d.count), 0)}{" "}
              contributions
            </span>
          </div>

          <div className="w-full bg-muted rounded h-2 overflow-hidden">
            <div
              className="h-2 bg-primary"
              style={{ width: `${selectedMonthStats.activeDaysPercent}%` }}
              aria-label={`Active days ${selectedMonthStats.activeDaysPercent}%`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to calculate current streak
function getCurrentStreak(data: HeatmapData[]): number {
  let streak = 0;
  const sortedData = [...data].reverse(); // Start from most recent

  for (const day of sortedData) {
    if (day.count > 0) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
