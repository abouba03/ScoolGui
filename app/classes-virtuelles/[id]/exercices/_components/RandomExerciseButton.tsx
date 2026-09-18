"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Shuffle, Loader2 } from "lucide-react";

export function RandomExerciseButton({
  classroomId,
  currentExerciseId,
}: {
  classroomId: string;
  currentExerciseId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function goToRandom() {
    setLoading(true);
    try {
      const url = new URL(
        `/api/virtual-classrooms/${classroomId}/exercices/random`,
        window.location.origin
      );
      if (currentExerciseId) url.searchParams.set("exclude", currentExerciseId);

      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.exerciseId) {
        router.push(`/classes-virtuelles/${classroomId}/exercices/${data.exerciseId}`);
      } else {
        alert("Bravo, vous avez résolu tous les exercices disponibles !");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={goToRandom}
      disabled={loading}
      className="h-9 rounded-xl border-slate-200/80 dark:border-zinc-700/80"
    >
      {loading ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Shuffle className="mr-1.5 h-4 w-4" />}
      Exercice aléatoire
    </Button>
  );
}
