import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShareResult } from "@/components/share-result";
import {
  CHALLENGE_POINTS_PER_CORRECT_ANSWER,
  CHALLENGE_PERFECT_SCORE_BONUS,
  CHALLENGE_MAX_TIME_BONUS_RATE,
} from "@/lib/challenge-scoring";

interface PageProps {
  params: { id: string; challengeId: string };
}

function getResultStatus(score: number, total: number) {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  if (percent >= 70) {
    return { label: "Défi réussi", description: "Bon travail, continue comme ça." };
  }
  if (percent >= 40) {
    return { label: "Résultat correct", description: "Encore un peu d'entraînement pour progresser." };
  }
  return { label: "À retravailler", description: "Relis le cours et retente un autre défi." };
}

export default async function ChallengeResultPage({ params }: PageProps) {
  const resolvedParams = await params;
  const classroomId = resolvedParams.id;
  const challengeId = resolvedParams.challengeId;
  const user = await getCurrentUser();
  if (!user) return <div className="p-6 text-center">Veuillez vous connecter.</div>;

  // Récupère la dernière tentative de l'utilisateur
  const attempt = await prisma.challengeAttempt.findFirst({
    where: { challengeId, userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { answers: true },
  });

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId, classroomId },
    include: { questions: true },
  });

  if (!attempt || !challenge) {
    return <div className="p-6 text-center">Aucun résultat trouvé.</div>;
  }

  const totalQuestions = challenge.questions.length;
  const correctCount = attempt.score;
  const wrongCount = Math.max(totalQuestions - correctCount, 0);
  const percent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const status = getResultStatus(correctCount, totalQuestions);
  const basePoints = correctCount * CHALLENGE_POINTS_PER_CORRECT_ANSWER;
  const accuracyBonus = attempt.accuracyBonus;
  const timeBonus = attempt.timeBonus;

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-6 sm:py-10">
      {/* Score summary */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Résultat du défi</p>
            <h1 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">{status.label}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{status.description}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-primary sm:text-5xl">{percent}%</div>
            <div className="mt-1 text-sm text-muted-foreground">
              {correctCount} / {totalQuestions} bonnes réponses
            </div>
          </div>
        </div>

        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-5 text-center">
          <div>
            <div className="text-lg font-semibold text-foreground">{totalQuestions}</div>
            <div className="text-xs text-muted-foreground">Questions</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-foreground">{correctCount}</div>
            <div className="text-xs text-muted-foreground">Correctes</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-foreground">{wrongCount}</div>
            <div className="text-xs text-muted-foreground">Incorrectes</div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href={`/classes-virtuelles/${classroomId}/challenges`}>
            <Button variant="outline" className="w-full sm:w-auto">
              Retour aux challenges
            </Button>
          </Link>
          <ShareResult compact title={`défi « ${challenge.title} »`} score={percent} />
        </div>
      </div>

      <section
        aria-labelledby="challenge-points-title"
        className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Votre score</p>
            <h2 id="challenge-points-title" className="text-3xl font-black text-primary sm:text-4xl">
              {attempt.points} points
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            {CHALLENGE_POINTS_PER_CORRECT_ANSWER} points par bonne réponse
            {" · "}bonus de rapidité jusqu’à {Math.round(CHALLENGE_MAX_TIME_BONUS_RATE * 100)} %
          </p>
        </div>

        <dl className="mt-5 grid gap-3 border-t border-primary/10 pt-5 sm:grid-cols-3">
          <div className="rounded-xl bg-background/80 p-4">
            <dt className="text-sm text-muted-foreground">
              Réponses correctes ({correctCount} × {CHALLENGE_POINTS_PER_CORRECT_ANSWER})
            </dt>
            <dd className="mt-1 text-xl font-bold text-foreground">{basePoints} pts</dd>
          </div>
          <div className="rounded-xl bg-background/80 p-4">
            <dt className="text-sm text-muted-foreground">
              Bonus sans faute ({CHALLENGE_PERFECT_SCORE_BONUS} pts si tout est correct)
            </dt>
            <dd className="mt-1 text-xl font-bold text-foreground">+{accuracyBonus} pts</dd>
          </div>
          <div className="rounded-xl bg-background/80 p-4">
            <dt className="text-sm text-muted-foreground">Bonus de rapidité</dt>
            <dd className="mt-1 text-xl font-bold text-foreground">+{timeBonus} pts</dd>
          </div>
        </dl>
      </section>

      {/* Detailed correction */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <h2 className="text-base font-semibold text-foreground">Correction détaillée</h2>
        <ol className="mt-4 divide-y divide-border">
          {challenge.questions.map((q, idx) => {
            const userAnswer = attempt.answers.find((a) => a.questionId === q.id);
            const correct = userAnswer?.isCorrect ?? false;
            return (
              <li key={q.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 text-xs font-medium text-muted-foreground">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-foreground sm:text-[15px]">
                      {q.text}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      correct
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {correct ? "Correct" : "Incorrect"}
                  </span>
                </div>

                <div className="mt-2 pl-7 text-sm">
                  <span className="text-muted-foreground">Votre réponse : </span>
                  <span className="font-medium text-foreground">
                    {userAnswer?.answer ? userAnswer.answer : <em className="text-muted-foreground">Non répondu</em>}
                  </span>
                </div>

                {!correct && (
                  <div className="mt-1 pl-7 text-sm">
                    <span className="text-muted-foreground">Réponse attendue : </span>
                    <span className="font-medium text-foreground">{q.answer}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}