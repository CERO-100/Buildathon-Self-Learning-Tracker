"use client";

import { useState } from "react";

interface HeatmapCellProps {
  level: 0 | 1 | 2 | 3 | 4;
  date?: string;
  count?: number;
}

export const HeatmapCell = ({ level, date, count = 0 }: HeatmapCellProps) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const getLevelClass = (level: number) => {
    switch (level) {
      case 0:
        return "bg-gray-100 dark:bg-gray-800/50 border-gray-200/50 dark:border-gray-700/30";
      case 1:
        return "bg-green-200 dark:bg-green-900/60 border-green-300 dark:border-green-800";
      case 2:
        return "bg-green-400 dark:bg-green-700 border-green-500 dark:border-green-600";
      case 3:
        return "bg-green-600 dark:bg-green-600 border-green-700 dark:border-green-500";
      case 4:
        return "bg-green-800 dark:bg-green-500 border-green-900 dark:border-green-400";
      default:
        return "bg-gray-100 dark:bg-gray-800/50 border-gray-200/50 dark:border-gray-700/30";
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getActivityText = (count: number) => {
    if (count === 0) return "No activity";
    if (count === 1) return "1 activity";
    return `${count} activities`;
  };

  const isToday = () => {
    if (!date) return false;
    const today = new Date().toISOString().split("T")[0];
    return date === today;
  };

  return (
    <div className="relative">
      <div
        className={`
          w-[10px] h-[10px] rounded-[2px] border-[0.5px] transition-all duration-150 cursor-pointer
          ${getLevelClass(level)}
          ${
            isToday() ? "ring-1 ring-blue-400 dark:ring-blue-500 scale-110" : ""
          }
          hover:ring-1 hover:ring-gray-400 dark:hover:ring-gray-500 hover:scale-125
        `}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        title={date ? `${getActivityText(count)} on ${formatDate(date)}` : ""}
      />

      {/* Tooltip */}
      {showTooltip && date && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50 animate-in fade-in zoom-in duration-150">
          <div className="bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-md px-2 py-1 shadow-lg whitespace-nowrap border border-gray-700 dark:border-gray-300">
            <div className="font-medium">{getActivityText(count)}</div>
            <div className="opacity-75">{formatDate(date)}</div>
            {/* Arrow */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-900 dark:border-t-gray-100"></div>
          </div>
        </div>
      )}
    </div>
  );
};
