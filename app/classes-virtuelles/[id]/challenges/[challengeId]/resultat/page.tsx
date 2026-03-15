import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/utils/auth";
import { Trophy, CheckCircle2, XCircle, Smile, Meh, Frown } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: { id: string; challengeId: string };
}

function getResultTheme(score: number, total: number) {
  const percent = (score / total) * 100;
  if (percent === 100) {
    return {
      color: "from-emerald-500 to-emerald-700",
      icon: <Trophy className="h-10 w-10 sm:h-12 sm:w-12 text-yellow-300 drop-shadow-lg" />,
      message: "Parfait ! Félicitations 🎉",
      emoji: "🥇",
    };
  }
  if (percent >= 70) {
    return {
      color: "from-blue-500 to-indigo-600",
      icon: <Smile className="h-10 w-10 sm:h-12 sm:w-12 text-blue-100 drop-shadow-lg" />,
      message: "Bravo, très bon score !",
      emoji: "😃",
    };
  }
  if (percent >= 40) {
    return {
      color: "from-amber-400 to-orange-500",
      icon: <Meh className="h-10 w-10 sm:h-12 sm:w-12 text-amber-100 drop-shadow-lg" />,
      message: "Pas mal, tu peux faire mieux la prochaine fois !",
      emoji: "🙂",
    };
  }
  return {
    color: "from-rose-500 to-red-600",
    icon: <Frown className="h-10 w-10 sm:h-12 sm:w-12 text-rose-100 drop-shadow-lg" />,
    message: "Courage, essaie ta chance dans un autre défi !",
    emoji: "💪",
  };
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

  const theme = getResultTheme(attempt.score, challenge.questions.length);
  const totalQuestions = challenge.questions.length;
  const correctCount = attempt.score;
  const wrongCount = Math.max(totalQuestions - correctCount, 0);
  const percent = Math.round((correctCount / totalQuestions) * 100);

  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <div className={`w-full rounded-2xl sm:rounded-3xl shadow-xl p-4 sm:p-8 mb-5 sm:mb-8 bg-gradient-to-r ${theme.color}`}>
        <div className="flex flex-col gap-4 sm:gap-5">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                {theme.icon}
              </div>
              <div>
                <div className="text-white/90 text-xs sm:text-sm font-medium">Résultat du challenge</div>
                <h1 className="text-white text-lg sm:text-3xl font-bold leading-tight">{theme.message}</h1>
              </div>
            </div>
            <div className="shrink-0 rounded-full bg-white/20 text-white px-3 py-1 text-xs sm:text-sm font-semibold border border-white/25">
              {theme.emoji} {percent}%
            </div>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-3 sm:px-4 sm:py-4">
            <div className="flex items-center justify-between text-white text-sm sm:text-base font-medium">
              <span>Score global</span>
              <span>
                <span className="font-bold">{correctCount}</span> / {totalQuestions}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-2.5 sm:p-3 text-white">
              <div className="text-[11px] sm:text-xs text-white/80">Bonnes réponses</div>
              <div className="text-xl sm:text-2xl font-bold">{correctCount}</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-2.5 sm:p-3 text-white">
              <div className="text-[11px] sm:text-xs text-white/80">Erreurs</div>
              <div className="text-xl sm:text-2xl font-bold">{wrongCount}</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-2.5 sm:p-3 text-white col-span-2 sm:col-span-1">
              <div className="text-[11px] sm:text-xs text-white/80">Total questions</div>
              <div className="text-xl sm:text-2xl font-bold">{totalQuestions}</div>
            </div>
          </div>

          <div className="pt-1">
            <Link href={`/classes-virtuelles/${classroomId}/challenges`}>
              <Button variant="secondary" className="w-full sm:w-auto shadow-sm">
                Retour aux challenges
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="w-full bg-background rounded-2xl border border-border/70 shadow-sm p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 text-primary">Correction détaillée</h2>
        <ol className="space-y-3 sm:space-y-4">
          {challenge.questions.map((q, idx) => {
            const userAnswer = attempt.answers.find(a => a.questionId === q.id);
            const correct =
              userAnswer?.answer?.trim().toLowerCase() === q.answer?.trim().toLowerCase();
            return (
              <li key={q.id} className="rounded-xl p-3 sm:p-4 border flex flex-col gap-2.5 bg-muted/20">
                <div className="flex items-start gap-2">
                  <span className="shrink-0 mt-0.5 h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-sm sm:text-base leading-relaxed">{q.text}</span>
                  {correct ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                  )}
                </div>
                <div className="text-sm sm:text-[15px]">
                  <span className="text-muted-foreground">Votre réponse : </span>
                  <span className={correct ? "text-green-700 font-semibold" : "text-red-700 font-semibold"}>
                    {userAnswer?.answer ?? <em>Non répondu</em>}
                  </span>
                </div>
                {!correct && (
                  <div className="text-sm text-muted-foreground">
                    Bonne réponse : <span className="font-semibold">{q.answer}</span>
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