"use client";

import React from "react";
import { Button } from "@/components/ui/button";

// Small inline icons (kept local to avoid adding deps)
const Icon = ({ children, className = "h-5 w-5", ...props }: any) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    {children}
  </svg>
);
const CheckCircle = (props: any) => (
  <Icon {...props}>
    <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);
const XCircle = (props: any) => (
  <Icon {...props}>
    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);

function ProgressRing({ percent, size = 96, stroke = 8 }: { percent: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <svg width={size} height={size} className="mx-auto block" aria-hidden>
      <defs>
        <linearGradient id="g1" x1="0%" x2="100%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} stroke="#e6eef8" fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={stroke}
        stroke="url(#g1)"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="text-sm font-semibold" fill="currentColor" style={{ fontSize: 18 }}>
        {clamped}%
      </text>
    </svg>
  );
}

export default function QuizResults({
  score,
  minScore,
  feedback,
  gradingLoading,
  showDetails,
  setShowDetails,
  onOpenChange,
  handleRetry,
  gradingResults,
}: {
  score: number | null;
  minScore: number;
  feedback: string;
  gradingLoading: boolean;
  showDetails: boolean;
  setShowDetails: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenChange: (o: boolean) => void;
  handleRetry: () => Promise<void> | void;
  gradingResults: any[] | null;
}) {
  const percent = score ?? 0;
  return (
    <div className="w-full flex justify-center">
  <div className="w-full max-w-xl bg-white/95 dark:bg-zinc-900/85 rounded-xl shadow-lg p-4 sm:p-5 border border-primary/6 dark:border-secondary/12 max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col gap-4">
          {/* Header */}
          <header className="text-center">
            <h3 className="text-lg font-bold text-primary dark:text-white">Résultats du quiz</h3>
            <p className="text-sm text-muted-foreground mt-1">Résumé et corrections — compact et lisible</p>
          </header>

          {/* Summary */}
          <section className="flex flex-col items-center gap-3 bg-gradient-to-b from-white to-muted/50 dark:from-zinc-900/80 dark:to-zinc-900/70 rounded-md p-4">
            <div className="w-28 h-28">
              <ProgressRing percent={percent} size={84} stroke={8} />
            </div>
            <div className="text-center">
              <div className={`text-md font-semibold ${score !== null && score >= minScore ? 'text-emerald-700' : 'text-destructive'}`}>
                {score !== null && score >= minScore ? 'Chapitre débloqué' : 'Score insuffisant'}
              </div>
              <div className="text-sm text-muted-foreground mt-1">{score !== null ? `${score}%` : '—'}</div>
            </div>
            {feedback ? (
              <div className={`mt-2 text-sm p-2 rounded-md w-full ${score !== null && score >= minScore ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-900/10 dark:text-emerald-200' : 'bg-destructive/10 text-destructive'}`}>
                {feedback}
              </div>
            ) : null}
          </section>

          {/* Actions */}
          <div className="flex gap-2 w-full">
            <Button onClick={() => setShowDetails(v => !v)} className="flex-1" disabled={gradingLoading}>
              {showDetails ? 'Masquer la correction' : 'Voir la correction'}
            </Button>
            {score !== null && score >= minScore ? (
              <Button onClick={() => onOpenChange(false)} disabled={gradingLoading} className="bg-gradient-to-r from-primary/90 to-secondary/90 text-white">
                Terminer
              </Button>
            ) : (
              <Button onClick={handleRetry} disabled={gradingLoading} className="border">
                Refaire
              </Button>
            )}
          </div>

          {/* Details (stacked) */}
          <section className={`${showDetails ? '' : 'hidden'} w-full`}>
            <h4 className="text-sm font-semibold mb-2">Détails des réponses</h4>
            <div className="space-y-3 max-h-[60vh] overflow-auto pr-2">
              {gradingResults && gradingResults.length > 0 ? (
                gradingResults.map((r: any) => (
                  <article key={r.index} className="bg-white/60 dark:bg-zinc-900/50 rounded-md p-3 border hover:shadow-md transition">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {r.correct ? (
                            <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
                              <CheckCircle className="h-5 w-5 text-emerald-600" />
                            </div>
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center">
                              <XCircle className="h-5 w-5 text-destructive" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-primary dark:text-white">{`Q${r.index + 1} — ${r.type?.toUpperCase()}`}</div>
                          <div className="text-sm text-muted-foreground">{r.question}</div>
                        </div>
                      </div>
                      {typeof r.score === 'number' && (
                        <div className="text-sm font-semibold text-primary">{Math.round((r.score || 0) * 100)}%</div>
                      )}
                    </div>

                    <div className="mt-3 flex flex-col gap-2">
                      <div className="text-sm px-2 py-1 bg-muted/20 rounded">Votre réponse: <span className="font-medium">{String(r.studentAnswer ?? '')}</span></div>
                      <div className="text-sm px-2 py-1 bg-muted/10 rounded">Attendu: <span className="font-medium">{String(r.expected ?? '')}</span></div>
                      {r.explanation && <div className="text-sm text-muted-foreground">{r.explanation}</div>}
                      {r.actionable && <div className="text-sm text-muted-foreground"><strong>Actions:</strong> {r.actionable}</div>}
                    </div>
                  </article>
                ))
              ) : (
                <div className="text-sm text-muted-foreground">Les détails des réponses seront affichés ici après correction.</div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
