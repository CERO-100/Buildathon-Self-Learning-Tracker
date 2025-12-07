"use client";

import { useState } from "react";
import { TileUserOverview } from "@/components/tiles/TileUserOverview";
import { TileHeatmap } from "@/components/tiles/TileHeatmap";
import { TileBadges } from "@/components/tiles/TileBadges";
import { TileLeaderboard } from "@/components/tiles/TileLeaderboard";
import { TileRecentPages } from "@/components/tiles/TileRecentPages";
import { TileTemplates } from "@/components/tiles/TileTemplates";
import { TilePagePreview } from "@/components/tiles/TilePagePreview";
import { Toast } from "@/components/molecules/Toast";
import { ModalBadgeUnlock } from "@/components/organisms/ModalBadgeUnlock";
import { Toolbar } from "@/components/molecules/Toolbar";

interface DashboardPageProps {
  user: any;
  heatmapData: any[];
  badges: any[];
  leaderboard: any;
  recentPages: any[];
  templates: any[];
  onNewPage: () => void;
  onOpenPage: (pageId: string) => void;
  onCheckIn: () => void;
  onUseTemplate?: (templateData?: any) => void; // ✅ Add template handler
}

export const DashboardPage = ({
  user,
  heatmapData,
  badges,
  leaderboard,
  recentPages,
  templates,
  onNewPage,
  onOpenPage,
  onCheckIn,
  onUseTemplate, // ✅ Add prop
}: DashboardPageProps) => {
  const [showToast, setShowToast] = useState(false);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [leaderboardRole, setLeaderboardRole] = useState("Students");

  const handleCheckIn = () => {
    onCheckIn();
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleBadgeClick = (badge: any) => {
    setSelectedBadge({
      label: `${badge.days}-Day Consistency`,
      description: `Congratulations! You've maintained a ${badge.days}-day streak. Keep up the amazing work!`,
      days: badge.days,
    });
    setShowBadgeModal(true);
  };

  const linkedPage = recentPages.find((p) => p.linkedToDashboard);

  const handleUseTemplate = (templateData?: any) => {
    // ✅ Handle template selection properly
    if (templateData) {
      console.log("Using template:", templateData);
      // Open modal with pre-filled template data
      onUseTemplate?.(templateData);
    } else {
      // Show all templates or just open new page modal
      onNewPage();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <Toolbar
        title="Dashboard"
        showSearch
        showFilter
        filterValue="All Activities"
        userName={user.name}
        userAvatar={user.avatar}
      />

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {/* Responsive Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-6 max-w-[1400px] mx-auto">
          {/* Left Column - Mobile: full width, Tablet: half, Desktop: 3 cols */}
          <div className="md:col-span-1 lg:col-span-3 space-y-4 md:space-y-6">
            <TileUserOverview
              user={user}
              onCheckIn={handleCheckIn}
              onNewPage={onNewPage}
            />
            <TileTemplates
              templates={templates}
              onUseTemplate={handleUseTemplate} // ✅ Pass correct handler
            />
          </div>

          {/* Center Column - Mobile: full width, Tablet: full, Desktop: 6 cols */}
          <div className="md:col-span-2 lg:col-span-6 space-y-4 md:space-y-6">
            <TileHeatmap data={heatmapData} onClick={() => {}} />
            <TileBadges badges={badges} onBadgeClick={handleBadgeClick} />
            {linkedPage && (
              <TilePagePreview
                page={linkedPage}
                onClick={() => onOpenPage(linkedPage.id)}
              />
            )}
          </div>

          {/* Right Column - Mobile: full width, Tablet: half, Desktop: 3 cols */}
          <div className="md:col-span-1 lg:col-span-3 space-y-4 md:space-y-6">
            <TileLeaderboard
              data={leaderboard}
              currentUser={user.name}
              role={leaderboardRole} // ✅ Pass the role prop
              onRoleChange={setLeaderboardRole} // ✅ Pass the onRoleChange prop
            />
            <TileRecentPages pages={recentPages} onPageClick={onOpenPage} />
          </div>
        </div>
      </div>

      <Toast show={showToast} points={10} onClose={() => setShowToast(false)} />

      {selectedBadge && (
        <ModalBadgeUnlock
          show={showBadgeModal}
          onClose={() => setShowBadgeModal(false)}
          badge={selectedBadge}
        />
      )}
    </div>
  );
};
