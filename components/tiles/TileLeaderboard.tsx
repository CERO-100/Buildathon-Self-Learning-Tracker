"use client";

import { Avatar } from "@/components/ui/avatar";
import { useState } from "react";

interface LeaderboardUser {
  rank: number;
  username: string;
  points?: number;
  daily_points?: number;
  monthly_points?: number;
  streak: number;
  user_type: string;
  is_current_user?: boolean;
}

interface LeaderboardData {
  overall: LeaderboardUser[];
  monthly: LeaderboardUser[];
  daily: LeaderboardUser[];
}

interface TileLeaderboardProps {
  data: LeaderboardData;
  currentUser?: string;
  className?: string;
  role?: string; // ✅ Add missing role prop
  onRoleChange?: (role: string) => void; // ✅ Add missing onRoleChange prop
}

export function TileLeaderboard({
  data = { overall: [], monthly: [], daily: [] },
  currentUser,
  className = "",
  role = "Students", // ✅ Add default value
  onRoleChange, // ✅ Add prop
}: TileLeaderboardProps) {
  const [activeTab, setActiveTab] = useState<"overall" | "monthly" | "daily">(
    "overall"
  );

  const getDisplayData = () => {
    switch (activeTab) {
      case "monthly":
        return data.monthly || [];
      case "daily":
        return data.daily || [];
      default:
        return data.overall || [];
    }
  };

  const getPointsDisplay = (user: LeaderboardUser) => {
    switch (activeTab) {
      case "monthly":
        return user.monthly_points || 0;
      case "daily":
        return user.daily_points || 0;
      default:
        return user.points || 0;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case "monthly":
        return "Monthly Top 3";
      case "daily":
        return "Daily Leaders";
      default:
        return "Overall Ranking";
    }
  };

  const displayData = getDisplayData();

  return (
    <div
      className={`bg-card border border-border rounded-2xl p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Leaderboard</h3>
        <div className="text-xs text-muted-foreground">{getTabTitle()}</div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-4 p-1 bg-muted rounded-lg">
        {[
          { key: "overall", label: "All Time" },
          { key: "monthly", label: "Monthly" },
          { key: "daily", label: "Daily" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 px-3 py-2 text-xs rounded-md transition-all ${
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {displayData.length > 0 ? (
          displayData.map((user, index) => (
            <div
              key={`${user.username}-${activeTab}-${index}`}
              className={`
                flex items-center gap-3 p-3 rounded-lg transition-all
                ${
                  user.is_current_user || user.username === currentUser
                    ? "bg-primary/10 border border-primary/20"
                    : "bg-muted/50 hover:bg-muted/70"
                }
              `}
            >
              <div className="flex-shrink-0">
                <div
                  className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold
                  ${
                    user.rank === 1
                      ? "bg-gradient-to-br from-yellow-400 to-yellow-600"
                      : user.rank === 2
                      ? "bg-gradient-to-br from-gray-400 to-gray-600"
                      : user.rank === 3
                      ? "bg-gradient-to-br from-orange-400 to-orange-600"
                      : "bg-gradient-to-br from-blue-500 to-purple-600"
                  }
                `}
                >
                  {user.rank <= 3
                    ? user.rank === 1
                      ? "🥇"
                      : user.rank === 2
                      ? "🥈"
                      : "🥉"
                    : user.rank}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-medium text-sm ${
                      user.is_current_user || user.username === currentUser
                        ? "text-primary"
                        : ""
                    }`}
                  >
                    {user.username || "Unknown User"}
                  </span>
                  {(user.is_current_user || user.username === currentUser) && (
                    <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                      You
                    </span>
                  )}
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full capitalize">
                    {user.user_type}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {getPointsDisplay(user)} points • {user.streak || 0} day
                  streak
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-muted-foreground text-sm py-4">
            No leaderboard data available
          </div>
        )}
      </div>

      {/* Quick Stats */}
      {displayData.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xs text-muted-foreground">Total Users</div>
              <div className="text-sm font-medium">{displayData.length}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Top Score</div>
              <div className="text-sm font-medium">
                {displayData[0] ? getPointsDisplay(displayData[0]) : 0}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Your Rank</div>
              <div className="text-sm font-medium">
                {displayData.find((u) => u.is_current_user)?.rank || "-"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
