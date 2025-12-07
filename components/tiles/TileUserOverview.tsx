import { Avatar } from "../atoms/Avatar";
import { Button } from "../atoms/Button";
import {
  FlameIcon,
  LocateFixedIcon,
  ChevronDownIcon,
  PlusIcon,
} from "lucide-react";

interface TileUserOverviewProps {
  user: {
    name: string;
    role: string;
    points: number;
    streak: number;
    avatar?: string;
    linkedPages: number;
  };
  onCheckIn: () => void;
  onNewPage: () => void;
}

export const TileUserOverview = ({
  user,
  onCheckIn,
  onNewPage,
}: TileUserOverviewProps) => {
  return (
    <div className="p-4 md:p-6 rounded-[12px] bg-[--color-card] border border-[--color-border] shadow-[var(--shadow-card)] hover:shadow-[0_0_0_1px_rgba(99,102,241,0.1)] dark:hover:shadow-[0_0_12px_rgba(99,102,241,0.15)] transition-shadow duration-300 space-y-4 md:space-y-6">
      {/* User info */}
      <div className="flex items-start gap-3 md:gap-4">
        <Avatar
          src={user.avatar}
          alt={user.name}
          size={56}
          className="md:w-16 md:h-16"
        />
        <div className="flex-1 min-w-0">
          <h2 className="mb-1 truncate text-base md:text-[--type-h2-size]">
            {user.name}
          </h2>
          <div className="flex items-center gap-2 px-2 py-1 rounded bg-[--color-surface-01] border border-[--color-border] w-fit cursor-pointer hover:bg-[--color-card] transition-colors">
            <span className="caption text-[--color-text-muted]">
              {user.role}
            </span>
            <ChevronDownIcon />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <div className="p-3 md:p-4 rounded-lg bg-[--color-surface-01] border border-[--color-border]">
          <div className="flex items-center gap-1 md:gap-2 mb-1">
            <LocateFixedIcon />
            <span className="caption text-[--color-text-muted]">Points</span>
          </div>
          <p className="mt-1 text-sm md:text-base">{user.points}</p>
          <div className="mt-2 h-1 rounded-full bg-[--color-border] overflow-hidden">
            <div
              className="h-full bg-[--color-accent] transition-all"
              style={{ width: `${user.points % 100}%` }}
            />
          </div>
        </div>

        <div className="p-3 md:p-4 rounded-lg bg-[--color-surface-01] border border-[--color-border]">
          <div className="flex items-center gap-1 md:gap-2 mb-1">
            <FlameIcon className="!text-[--color-success]" />
            <span className="caption text-[--color-text-muted]">Streak</span>
          </div>
          <p className="mt-1 text-sm md:text-base">{user.streak} days</p>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <Button
          id="#btn-check-in"
          variant="primary"
          size="medium"
          className="w-full"
          onClick={onCheckIn}
        >
          <FlameIcon className="!text-white" />
          Check In
        </Button>
        <Button
          id="#btn-new-page"
          variant="secondary"
          size="medium"
          className="w-full"
          onClick={onNewPage}
        >
          <PlusIcon />
          New Page
        </Button>
      </div>

      {/* Linked pages */}
      <div className="pt-4 border-t border-[--color-border]">
        <span className="caption text-[--color-text-muted]">
          Linked Pages:{" "}
          <span className="text-[--color-accent]">{user.linkedPages}</span>
        </span>
      </div>
    </div>
  );
};
