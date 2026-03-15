"use client";

import { BADGES, UserStats } from "./badges-data";
import { CheckCircle2, Lock, Medal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface BadgeListProps {
  userStats: UserStats;
}

export default function BadgeList({ userStats }: BadgeListProps) {
  const badges = BADGES.map((badge) => ({
    ...badge,
    unlocked: badge.condition(userStats),
  }));

  const unlockedCount = badges.filter((badge) => badge.unlocked).length;
  const lockedCount = badges.length - unlockedCount;
  const orderedBadges = [...badges].sort((a, b) => Number(b.unlocked) - Number(a.unlocked));

  return (
    <div className="space-y-3">
      <div className="rounded-xl border bg-background/70 p-3.5 ring-1 ring-primary/10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Medal className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Progression des badges</p>
              <p className="text-xs text-muted-foreground">{unlockedCount} débloqué{unlockedCount > 1 ? "s" : ""} · {lockedCount} à obtenir</p>
            </div>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" className="h-9 rounded-lg whitespace-nowrap">
                Voir les badges
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl p-0 overflow-hidden">
              <DialogHeader className="p-4 sm:p-5 border-b bg-gradient-to-r from-primary/8 to-secondary/8">
                <DialogTitle className="text-base sm:text-lg">Mes Réalisations</DialogTitle>
                <DialogDescription>
                  Liste complète des badges, triée des badges débloqués vers ceux à obtenir.
                </DialogDescription>
              </DialogHeader>

              <div className="max-h-[70vh] overflow-y-auto p-3 sm:p-4 space-y-2.5">
                {orderedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`
                      rounded-xl border p-3 sm:p-3.5 flex items-start gap-3
                      ${badge.unlocked
                        ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20"
                        : "bg-muted/20 border-border/80"}
                    `}
                  >
                    <div className="h-10 w-10 rounded-lg bg-background/90 ring-1 ring-border flex items-center justify-center shrink-0">
                      {badge.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm sm:text-[15px] font-semibold leading-tight">{badge.title}</p>
                        {badge.unlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[11px] font-semibold">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Débloqué
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px] font-medium">
                            <Lock className="h-3.5 w-3.5" />
                            À débloquer
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}