"use client";
import { useState } from "react";
import { BADGES, UserStats } from "./badges-data";
import { MoreHorizontal, X } from "lucide-react";

interface BadgeListProps {
  userStats: UserStats;
}

export default function BadgeList({ userStats }: BadgeListProps) {
  const maxVisible = 5;
  const [showAll, setShowAll] = useState(false);

  const visibleBadges = BADGES.slice(0, maxVisible);
  const hiddenBadges = BADGES.slice(maxVisible);
  const hiddenCount = hiddenBadges.length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {(showAll ? BADGES : visibleBadges).map((badge) => {
        const unlocked = badge.condition(userStats);
        return (
          <div
            key={badge.id}
            className={`p-4 rounded-lg border flex items-center gap-3 transition
              ${unlocked ? "bg-primary/10 border-primary/20" : "bg-muted/30 border-border opacity-60"}
            `}
          >
            <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center">
              {badge.icon}
            </div>
            <div>
              <h3 className="font-medium mb-1">{badge.title}</h3>
              <p className="text-sm text-muted-foreground">{badge.description}</p>
              {unlocked && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                  Débloqué
                </span>
              )}
            </div>
          </div>
        );
      })}
      {!showAll && hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="p-4 rounded-lg border flex flex-col items-center justify-center gap-2 bg-muted/30 border-border hover:bg-muted transition"
        >
          <MoreHorizontal className="h-8 w-8 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Voir +{hiddenCount} badges
          </span>
        </button>
      )}
      {showAll && (
        <button
          type="button"
          onClick={() => setShowAll(false)}
          className="p-4 rounded-lg border flex flex-col items-center justify-center gap-2 bg-muted/30 border-border hover:bg-muted transition"
        >
          <X className="h-8 w-8 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Réduire
          </span>
        </button>
      )}
    </div>
  );
}