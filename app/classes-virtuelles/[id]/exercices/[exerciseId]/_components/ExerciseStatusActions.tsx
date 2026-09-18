"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Star, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExerciseStatusActionsProps {
  classroomId: string;
  exerciseId: string;
  initialFavorite: boolean;
  initialResolved: boolean;
}

export function ExerciseStatusActions({
  classroomId,
  exerciseId,
  initialFavorite,
  initialResolved,
}: ExerciseStatusActionsProps) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const [resolved, setResolved] = useState(initialResolved);
  const [loading, setLoading] = useState<"favorite" | "resolved" | null>(null);

  async function updateStatus(patch: { favorite?: boolean; resolved?: boolean }) {
    const key = patch.favorite !== undefined ? "favorite" : "resolved";
    setLoading(key);
    try {
      const res = await fetch(
        `/api/virtual-classrooms/${classroomId}/exercices/${exerciseId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      );
      if (res.ok) {
        const data = await res.json();
        setFavorite(data.favorite);
        setResolved(data.resolved);
      }
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={loading === "favorite"}
        onClick={() => updateStatus({ favorite: !favorite })}
        className={cn(
          "h-9 rounded-xl border-slate-200/80 dark:border-zinc-700/80",
          favorite && "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700/60 dark:bg-amber-950/30 dark:text-amber-300"
        )}
      >
        <Star className={cn("mr-1.5 h-4 w-4", favorite && "fill-current")} />
        {favorite ? "Favori" : "Ajouter aux favoris"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={loading === "resolved"}
        onClick={() => updateStatus({ resolved: !resolved })}
        className={cn(
          "h-9 rounded-xl border-slate-200/80 dark:border-zinc-700/80",
          resolved && "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700/60 dark:bg-emerald-950/30 dark:text-emerald-300"
        )}
      >
        <CheckCircle2 className="mr-1.5 h-4 w-4" />
        {resolved ? "Résolu" : "Marquer comme résolu"}
      </Button>
    </div>
  );
}
