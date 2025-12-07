import React from "react";
import { Avatar } from "../atoms/Avatar";
import { Input } from "../atoms/Input";

interface ToolbarProps {
  title: string;
  showSearch?: boolean;
  showFilter?: boolean;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  userAvatar?: string;
  userName?: string;
}

export const Toolbar = ({
  title,
  showSearch = false,
  showFilter = false,
  filterValue = "",
  onFilterChange,
  userAvatar,
  userName = "User",
}: ToolbarProps) => {
  return (
    <div className="h-[56px] md:h-[72px] px-4 md:px-6 flex items-center justify-between border-b border-[--color-border] bg-[--color-surface-01]">
      <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
        <h2 className="truncate">{title}</h2>
        {showFilter && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-[--radius] bg-[--color-card] border border-[--color-border] cursor-pointer hover:bg-[--color-surface-01]">
            <span className="text-sm md:text-base">{filterValue}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {showSearch && (
          <div className="hidden md:block w-48 lg:w-64">
            <Input variant="search" />
          </div>
        )}
        <Avatar src={userAvatar} alt={userName} size={32} />
      </div>
    </div>
  );
};
