"use client";

import { useState } from "react";
import QuillViewer from "@/components/QuillViewer";

export default function SolutionReveal({ html }: { html: string }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20">
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-emerald-100/60 dark:hover:bg-emerald-900/20"
      >
        <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
          {revealed ? "Masquer la résolution" : "Afficher la résolution"}
        </span>
      </button>

      {revealed && (
        <div className="border-t border-emerald-200/80 bg-white/70 px-4 py-4 dark:border-emerald-900/60 dark:bg-zinc-950/40">
          <QuillViewer html={html} className="prose max-w-none prose-sm text-slate-700 dark:text-slate-200" />
        </div>
      )}
    </div>
  );
}

