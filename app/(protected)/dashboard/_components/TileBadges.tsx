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
  className?: string;
}

export function TileBadges({ badges, className = "" }: TileBadgesProps) {
  return (
    <div
      className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 ${className}`}
    >
      {badges.map((badge) => (
        <div
          key={badge.id}
          className={`
            p-4 rounded-xl border transition-all duration-200 hover:scale-105
            ${
              badge.earned
                ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-muted/50 border-border text-muted-foreground"
            }
          `}
        >
          <div className="text-center">
            <div className="text-2xl mb-2">{badge.icon}</div>
            <h3 className="font-semibold text-sm mb-1">{badge.name}</h3>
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
  );
}
