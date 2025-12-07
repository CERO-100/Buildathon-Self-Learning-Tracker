"use client";

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: string | null;
}

interface TileBadgesProps {
  badges: Badge[];
  onBadgeClick?: (badge: Badge) => void;
  className?: string;
}

export function TileBadges({
  badges,
  onBadgeClick,
  className = "",
}: TileBadgesProps) {
  return (
    <div
      className={`bg-card border border-border rounded-2xl p-6 ${className}`}
    >
      <h3 className="text-lg font-semibold mb-4">Achievements</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {badges.map((badge) => (
          <div
            key={badge.id}
            onClick={() => onBadgeClick?.(badge)}
            className={`
              p-4 rounded-xl border transition-all duration-200 hover:scale-105 cursor-pointer
              ${
                badge.earned
                  ? "bg-primary/10 border-primary/20 text-primary"
                  : "bg-muted/50 border-border text-muted-foreground"
              }
            `}
          >
            <div className="text-center">
              <div className="text-2xl mb-2">{badge.icon}</div>
              <h4 className="font-semibold text-sm mb-1">{badge.name}</h4>
              <p className="text-xs opacity-75 line-clamp-2">
                {badge.description}
              </p>
              {badge.earned && badge.earnedDate && (
                <p className="text-xs mt-2 opacity-60">
                  Earned {badge.earnedDate}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
