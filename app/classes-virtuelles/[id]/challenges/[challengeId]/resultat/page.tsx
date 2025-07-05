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
      color: "bg-gradient-to-r from-green-400 to-green-600",
      icon: <Trophy className="h-12 w-12 text-yellow-400 drop-shadow-lg" />,
      message: "Parfait ! Félicitations 🎉",
      emoji: "🥇",
    };
  }
  if (percent >= 70) {
    return {
      color: "bg-gradient-to-r from-blue-400 to-blue-600",
      icon: <Smile className="h-12 w-12 text-blue-200 drop-shadow-lg" />,
      message: "Bravo, très bon score !",
      emoji: "😃",
    };
  }
  if (percent >= 40) {
    return {
      color: "bg-gradient-to-r from-yellow-300 to-yellow-500",
      icon: <Meh className="h-12 w-12 text-yellow-200 drop-shadow-lg" />,
      message: "Pas mal, tu peux faire mieux la prrochaine fois !",
      emoji: "🙂",
    };
  }
  return {
    color: "bg-gradient-to-r from-red-400 to-red-600",
    icon: <Frown className="h-12 w-12 text-red-200 drop-shadow-lg" />,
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

  return (
    <div className=" mx-auto p-6 flex flex-col items-center">
      <div className={`w-full rounded-2xl shadow-xl p-8 mb-8 flex flex-col items-center ${theme.color}`}>
        <div className="mb-2">{theme.icon}</div>
        <div className="text-3xl font-bold text-white mb-2">{theme.message}</div>
        <div className="text-lg text-white/90 mb-2">
          {theme.emoji} Score : <span className="font-bold">{attempt.score}</span> / {challenge.questions.length}
        </div>
        <div className="flex gap-2 mt-2">
          <Link href={`/classes-virtuelles/${classroomId}/challenges`}>
            <Button variant="secondary" className="shadow">
              Retour aux challenges
            </Button>
          </Link>
          
        </div>
      </div>
      <div className="w-full bg-background rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4 text-primary">Correction détaillée</h2>
        <ol className="space-y-6 list-decimal ml-6">
          {challenge.questions.map((q, idx) => {
            const userAnswer = attempt.answers.find(a => a.questionId === q.id);
            const correct =
              userAnswer?.answer?.trim().toLowerCase() === q.answer?.trim().toLowerCase();
            return (
              <li key={q.id} className="rounded-lg p-4 border flex flex-col gap-2 bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-base">{idx + 1}. {q.text}</span>
                  {correct ? (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                </div>
                <div>
                  <span className="text-sm">Votre réponse : </span>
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