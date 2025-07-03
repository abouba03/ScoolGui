import { getCurrentUser } from "@/lib/utils/auth";
import { getUserEnrollment } from "@/lib/actions/virtual-classroom";
import RedirectPayment from "../_components/redirect-payement";
import { getActualStatus } from "@/lib/utils/enrollment-status";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Trophy,
  Medal,
  Star,
  Calendar,
  Award,
  Flame,
  Rocket,
  Target,
  Zap,
  Shield,
  ThumbsUp,
  Smile,
  BookOpen,
} from "lucide-react";
import { prisma } from "@/lib/db";
import ChallengeList from "./_components/challengeList";
import Classement from "./_components/classement";
import BadgeList from "./_components/BadgeList";
import { cookies } from "next/headers";

interface PageProps {
  params: { id: string };
  searchParams?: { all?: string };
}

type Challenge = {
  id: string;
  title: string;
  description: string;
  reward?: string;
  progress: number;
  expiresAt?: Date | string | null;
};

const challengeIcons = [
  <Award key="award" className="h-8 w-8 text-primary" />,
  <Flame key="flame" className="h-8 w-8 text-orange-500" />,
  <Rocket key="rocket" className="h-8 w-8 text-blue-500" />,
  <Target key="target" className="h-8 w-8 text-green-600" />,
  <Zap key="zap" className="h-8 w-8 text-yellow-500" />,
  <Shield key="shield" className="h-8 w-8 text-indigo-500" />,
  <ThumbsUp key="thumbsup" className="h-8 w-8 text-pink-500" />,
  <Smile key="smile" className="h-8 w-8 text-amber-500" />,
  <BookOpen key="bookopen" className="h-8 w-8 text-cyan-500" />,
];

export default async function ChallengesPage({ params, searchParams }: PageProps) {
  const classroomId = params.id;
  const user = await getCurrentUser();
  if (!user) return null;
  
  const enrollment = await getUserEnrollment();

  // ✅ Vérification stricte du statut actif
  if (!enrollment || enrollment.VirtualClassroom.id !== classroomId) {
    return <RedirectPayment />;
  }

  // Vérifier le statut réel de l'abonnement
  const actualStatus = getActualStatus(enrollment);
  
  if (actualStatus !== "ACTIVE") {
    return <RedirectPayment />;
  }

  // Récupère tous les challenges pour cette classe (inclut expiresAt)
  const allChallenges: Challenge[] = (await prisma.challenge.findMany({
    where: { classroomId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      reward: true,
      progress: true,
      expiresAt: true,
    },
  })).map((c) => ({
    ...c,
    reward: c.reward ?? undefined,
  }));

  // Filtre les challenges non expirés
  const now = new Date();
  const challenges = allChallenges.filter(
    (c) => !c.expiresAt || new Date(c.expiresAt) > now
  );

  // Récupère les tentatives de l'utilisateur pour ces challenges
  const attempts = await prisma.challengeAttempt.findMany({
    where: {
      userId: user.id,
      challengeId: { in: challenges.map((c) => c.id) },
    },
    select: {
      challengeId: true,
      score: true,
    },
  });

  // CLASSEMENT & STATISTIQUES
  const students = await prisma.virtualClassroomEnrollment.findMany({
    where: { classroomId },
    include: { User: true },
  });

  const allAttempts = await prisma.challengeAttempt.findMany({
    where: {
      challengeId: { in: challenges.map(c => c.id) },
      userId: { in: students.map(s => s.studentId) },
    },
    include: { user: true },
  });

  const studentStats = students.map((student) => {
    const userAttempts = allAttempts.filter(a => a.userId === student.studentId);
    const score = userAttempts.reduce((sum, a) => sum + a.score, 0);
    const progress = challenges.length > 0 ? Math.round((userAttempts.length / challenges.length) * 100) : 0;
    const challengesCompleted = userAttempts.length;
    return {
      id: student.User.id,
      name: `${student.User.firstName ?? ""} ${student.User.lastName ?? ""}`.trim() || student.User.email,
      score,
      progress,
      challengesCompleted,
    };
  });

  const rankings = studentStats.sort((a, b) => b.score - a.score).slice(0, 5);

  const currentUserId = user.id;
  const myStats = studentStats.find(s => s.id === currentUserId);
  const myPosition = studentStats.sort((a, b) => b.score - a.score).findIndex(s => s.id === currentUserId) + 1;

  // Affiche max 2 challenges, le reste dans ChallengeList
  const maxVisible = 2;
  const visibleChallenges = challenges.slice(0, maxVisible);

  // Utilise searchParams pour détecter ?all=1
  const showAll = searchParams?.all === "1";
  const displayChallenges = showAll ? challenges : visibleChallenges;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Défis et Classement</h1>
        <p className="text-muted-foreground">
          Relevez des défis et comparez vos progrès avec vos camarades
        </p>
      </div>

      {/* Nouveau header horizontal Mes Statistiques */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-2xl shadow-lg px-6 py-4 ring-1 ring-primary/10 dark:ring-secondary/20">
          <div className="flex items-center gap-3">
            <Star className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-primary dark:text-white">Mes Statistiques</span>
          </div>
          <div className="flex flex-wrap gap-6 justify-center md:justify-end w-full md:w-auto">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Position actuelle</p>
                <p className="text-lg font-bold text-primary dark:text-white">
                  {myPosition > 0 ? `${myPosition}${myPosition === 1 ? "er" : "ème"}` : "Non classé"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Score total</p>
                <p className="text-lg font-bold text-primary dark:text-white">
                  {myStats ? myStats.score * 3 : 0} pts
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Medal className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Challenges faits</p>
                <p className="text-lg font-bold text-primary dark:text-white">
                  {myStats?.challengesCompleted ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Ajoute overflow-y-auto si showAll */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            style={
              showAll
                ? {
                    maxHeight: "60vh",
                    overflowY: "auto",
                    paddingRight: "0.5rem",
                  }
                : undefined
            }
          >
            {displayChallenges.length === 0 && (
              <Card className="col-span-full flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed text-center">
                <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
                <div className="text-lg font-semibold mb-2">Aucun défi actif pour le moment.</div>
                <p className="text-sm text-muted-foreground mb-4">
                  Revenez plus tard pour de nouveaux challenges !
                </p>
              </Card>
            )}
            {displayChallenges.map((challenge, idx) => {
              const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
              const icon = challengeIcons[idx % challengeIcons.length];
              return (
                <Card
                  key={challenge.id}
                  className="flex flex-col justify-between shadow-xl border-none rounded-2xl bg-white/90 dark:bg-background/90 ring-1 ring-primary/10 dark:ring-secondary/20 hover:shadow-2xl hover:scale-[1.025] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group"
                  style={{ boxShadow: "0 8px 32px 0 rgba(31,38,135,0.10)" }}
                >
                  <CardHeader className="pb-2 flex flex-row items-center gap-3">
                    <div className="flex-shrink-0">
                      <div className="rounded-full bg-primary/10 p-2 shadow">{icon}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg font-bold text-primary dark:text-white line-clamp-1">{challenge.title}</CardTitle>
                      <CardDescription className="line-clamp-2 text-zinc-600 dark:text-zinc-300">
                        {challenge.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-2 items-center mb-2">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-none">
                        Récompense : {challenge.reward ?? "?"}
                      </Badge>
                      {expiresAt && (
                        <Badge
                          className="flex items-center text-primary gap-1 px-3 py-1 rounded-full bg-green-200 border-none shadow-sm text-xs font-semibold"
                          title={`Expire le ${expiresAt.toLocaleDateString()} à ${expiresAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                        >
                          <Calendar className="h-4 w-4 mr-1" />
                          {expiresAt.toLocaleDateString()}{" "}
                        </Badge>
                      )}
                    </div>
                    <Link
                      href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}`}
                      className="inline-block px-4 py-2 rounded-lg bg-gradient-to-r from-primary/90 to-green-800 text-white font-semibold shadow hover:scale-105 hover:shadow-lg transition text-center"
                    >
                      Voir le défi
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {/* Bouton pour voir plus */}
          {!showAll && challenges.length > maxVisible && (
            <div className="flex justify-center mt-6">
              <Link
                href={`?all=1`}
                className="rounded-full px-6 py-2 font-semibold bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border-none shadow hover:scale-105 transition"
              >
                Voir tous les challenges
              </Link>
            </div>
          )}
          {/* Bouton pour revenir à l'affichage réduit */}
          {showAll && (
            <div className="flex justify-center mt-6">
              <Link
                href={`?`}
                className="rounded-full px-6 py-2 font-semibold bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border-none shadow hover:scale-105 transition"
              >
                Réduire la liste
              </Link>
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Medal className="h-5 w-5 text-primary" />
                <CardTitle>Mes Réalisations</CardTitle>
              </div>
              <CardDescription>
                Badges et récompenses obtenues
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BadgeList userStats={{
                totalScore: myStats?.score ?? 0,
                challengesCompleted: myStats?.challengesCompleted ?? 0,
                topRank: myPosition === 1,
                challengesCompletedInWeek: myStats?.challengesCompleted ?? 0,
                streakDays: 0,
                allChallengesCompleted: false,
                firstPlaceCount: 0,
                challengesCreated: 0,
                peerHelped: 0,
              }} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Classement rankings={rankings} />
          {/* Supprime l'ancienne card Mes Statistiques ici */}
        </div>
      </div>
    </div>
  );
}