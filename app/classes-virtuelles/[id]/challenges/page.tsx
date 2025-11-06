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
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const classroomId = resolvedParams.id;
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

  // Créer un Set des IDs des challenges complétés
  const completedChallengeIds = new Set(attempts.map(a => a.challengeId));

  // Séparer les challenges en non faits et complétés
  const incompleteChallenges = challenges.filter(c => !completedChallengeIds.has(c.id));
  const completedChallenges = challenges.filter(c => completedChallengeIds.has(c.id));

  // Réorganiser l'ordre : non faits d'abord, puis complétés
  const orderedChallenges = [...incompleteChallenges, ...completedChallenges];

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

  const rankings = studentStats.sort((a, b) => b.score - a.score).slice(0, 10); // Augmenté à 10

  const currentUserId = user.id;
  const myStats = studentStats.find(s => s.id === currentUserId);
  const myPosition = studentStats.sort((a, b) => b.score - a.score).findIndex(s => s.id === currentUserId) + 1;

  // Utilise searchParams pour détecter ?all=1
  const showAll = resolvedSearchParams?.all === "1";
  const maxVisible = 2;
  
  // Pour l'affichage limité, prioriser les challenges non faits
  const displayChallenges = showAll ? orderedChallenges : [
    ...incompleteChallenges.slice(0, Math.min(maxVisible, incompleteChallenges.length)),
    ...completedChallenges.slice(0, Math.max(0, maxVisible - incompleteChallenges.length))
  ];

  return (
    <div className="p-6">
      {/* Hero */}
      <div className="mb-8">
        <Card className="relative overflow-hidden p-6 bg-gradient-to-br from-primary/6 to-secondary/4 ring-1 ring-primary/10">
          <div className="absolute -left-20 -top-20 w-56 h-56 rounded-full opacity-20 bg-primary/20 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Défis & Classement</h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-xl">Relevez des défis, gagnez des récompenses et comparez vos progrès avec la classe. C'est fun, court et efficace.</p>
              <div className="mt-4 flex gap-3 flex-wrap">
                <a href={`?all=1`} className="inline-flex items-center px-4 py-2 rounded-md bg-primary text-white font-semibold shadow-sm hover:opacity-95">Voir tous les challenges</a>
                <button className="inline-flex items-center px-4 py-2 rounded-md border border-primary/10 text-muted-foreground bg-transparent" disabled aria-disabled>Créer un défi</button>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <div className="text-xs text-muted-foreground">Challenge progression</div>
              <div className="text-xl font-extrabold text-primary">{myStats ? `${myStats.progress}%` : '—'}</div>
            </div>
          </div>
        </Card>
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
          {/* Section des challenges non faits */}
          {incompleteChallenges.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Target className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-primary">Challenges disponibles</h2>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {incompleteChallenges.length}
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {displayChallenges
                  .filter(c => !completedChallengeIds.has(c.id))
                  .map((challenge, idx) => {
                    const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
                    const icon = challengeIcons[idx % challengeIcons.length];
                    return (
                      <Card
                        key={challenge.id}
                        className="flex flex-col justify-between rounded-2xl bg-primary/5 dark:bg-background/90 ring-1 ring-primary/10 hover:shadow-2xl hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden group"
                      >
                        <div className="absolute top-2 right-2">
                            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                            Nouveau
                          </Badge>
                        </div>
                        <CardHeader className="pb-2 flex flex-row items-center gap-3">
                          <div className="flex-shrink-0">
                            <div className="rounded-full bg-primary/10 p-2 shadow">{icon}</div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg font-bold text-primary dark:text-white line-clamp-1">
                              {challenge.title}
                            </CardTitle>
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
                              <Badge className="flex items-center text-primary gap-1 px-3 py-1 rounded-full bg-green-200 border-none shadow-sm text-xs font-semibold">
                                <Calendar className="h-4 w-4 mr-1" />
                                {expiresAt.toLocaleDateString()}
                              </Badge>
                            )}
                          </div>
                            <Link
                              href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}`}
                              className="inline-block px-4 py-2 rounded-lg bg-primary text-white font-semibold shadow hover:opacity-95 transition text-center"
                            >
                              Commencer le défi
                            </Link>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Section des challenges complétés */}
          {completedChallenges.length > 0 && showAll && (
            <div className="space-y-4 mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="h-5 w-5 text-green-600" />
                <h2 className="text-xl font-semibold text-green-600">Challenges complétés</h2>
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  {completedChallenges.length}
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {completedChallenges.map((challenge, idx) => {
                  const userAttempt = attempts.find(a => a.challengeId === challenge.id);
                  const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
                  const icon = challengeIcons[idx % challengeIcons.length];
                  return (
                    <Card
                      key={challenge.id}
                      className="flex flex-col justify-between rounded-2xl bg-primary/5 dark:bg-background/80 border border-primary/10 relative overflow-hidden opacity-90 hover:opacity-100 transition-all duration-300"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-green-500 text-white border-none">
                          ✓ Terminé
                        </Badge>
                      </div>
                      <CardHeader className="pb-2 flex flex-row items-center gap-3">
                        <div className="flex-shrink-0">
                          <div className="rounded-full bg-green-100 p-2 shadow">
                            <Trophy className="h-6 w-6 text-green-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg font-bold text-gray-700 dark:text-gray-300 line-clamp-1">
                            {challenge.title}
                          </CardTitle>
                          <CardDescription className="line-clamp-2 text-gray-500 dark:text-gray-400">
                            {challenge.description}
                          </CardDescription>
                        </div>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-2 items-center mb-2">
                          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                            Score : {(userAttempt?.score ? userAttempt.score * 3 : 0)} pts
                          </Badge>
                          <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                            Récompense : {challenge.reward ?? "?"}
                          </Badge>
                        </div>
                        <Link
                          href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}/resultat`}
                          className="inline-block px-4 py-2 rounded-lg bg-primary/10 text-primary font-semibold shadow-sm hover:opacity-90 transition text-center"
                        >
                          Voir les résultats
                        </Link>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Message si aucun challenge */}
          {challenges.length === 0 && (
            <Card className="col-span-full flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed text-center">
              <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
              <div className="text-lg font-semibold mb-2">Aucun défi actif pour le moment.</div>
              <p className="text-sm text-muted-foreground mb-4">
                Revenez plus tard pour de nouveaux challenges !
              </p>
            </Card>
          )}

          {/* Boutons pour voir plus/moins */}
          {!showAll && challenges.length > maxVisible && (
            <div className="flex justify-center mt-6">
              <Link
                href={`?all=1`}
                className="rounded-full px-6 py-2 font-semibold bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border-none shadow hover:scale-105 transition"
              >
                Voir tous les challenges ({challenges.length})
              </Link>
            </div>
          )}
          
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
        </div>

        <div className="space-y-6">
          {/* Classement Top 10 - En premier */}
          <Card className="shadow-xl border-0 rounded-2xl bg-primary/5 dark:bg-background/95 ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-t-2xl">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 lg:h-6 lg:w-6 text-primary" />
                <CardTitle className="text-lg lg:text-xl text-primary dark:text-white">Classement Top 10</CardTitle>
              </div>
              <CardDescription className="text-sm text-muted-foreground dark:text-gray-300">
                Les meilleurs élèves de la classe
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 lg:p-6">
              <div className="space-y-3 lg:space-y-4">
                {rankings.map((student, idx) => (
                  <div 
                    key={student.id} 
                    className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                      student.id === currentUserId 
                        ? 'bg-primary/10 ring-2 ring-primary/20' 
                        : 'hover:bg-muted/50'
                    }`}
                  >
                    <div className={`
                      flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 rounded-full font-bold text-sm lg:text-base
                      ${idx === 0 ? 'bg-yellow-100 text-yellow-800' : 
                        idx === 1 ? 'bg-gray-100 text-gray-800' : 
                        idx === 2 ? 'bg-orange-100 text-orange-800' : 
                        'bg-primary/10 text-primary'}
                    `}>
                      {idx < 3 ? ['🥇', '🥈', '🥉'][idx] : idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm lg:text-base truncate">
                        {student.name}
                        {student.id === currentUserId && (
                          <span className="ml-2 text-xs text-primary font-bold">(Vous)</span>
                        )}
                      </p>
                      <div className="flex items-center gap-2 text-xs lg:text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          {student.score * 3} pts
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Medal className="h-3 w-3" />
                          {student.challengesCompleted} défis
                        </span>
                      </div>
                    </div>
                    {student.id === currentUserId && (
                      <div className="flex items-center justify-center w-6 h-6 bg-primary/20 rounded-full">
                        <Star className="h-3 w-3 text-primary" />
                      </div>
                    )}
                  </div>
                ))}
                
                {/* Si l'utilisateur n'est pas dans le top 10, l'afficher séparément */}
                {myPosition > 10 && (
                  <>
                    <div className="border-t pt-3 mt-3">
                      <p className="text-xs text-muted-foreground text-center mb-2">Votre position</p>
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/10 ring-2 ring-primary/20">
                        <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 rounded-full font-bold text-sm lg:text-base bg-primary/20 text-primary">
                          {myPosition}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm lg:text-base truncate">
                            {myStats?.name}
                            <span className="ml-2 text-xs text-primary font-bold">(Vous)</span>
                          </p>
                          <div className="flex items-center gap-2 text-xs lg:text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {myStats ? myStats.score * 3 : 0} pts
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Medal className="h-3 w-3" />
                              {myStats?.challengesCompleted ?? 0} défis
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-center w-6 h-6 bg-primary/20 rounded-full">
                          <Star className="h-3 w-3 text-primary" />
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Badges et récompenses - En second */}
          <Card className="shadow-xl border-0 rounded-2xl bg-primary/5 dark:bg-background/95 ring-1 ring-primary/10 dark:ring-secondary/20">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-t-2xl">
              <div className="flex items-center gap-2">
                <Medal className="h-5 w-5 lg:h-6 lg:w-6 text-primary" />
                <CardTitle className="text-lg lg:text-xl text-primary dark:text-white">Mes Réalisations</CardTitle>
              </div>
              <CardDescription className="text-sm text-muted-foreground dark:text-gray-300">
                Badges et récompenses obtenues
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 lg:p-6">
              <BadgeList userStats={{
                totalScore: myStats?.score ?? 0,
                challengesCompleted: myStats?.challengesCompleted ?? 0,
                topRank: myPosition === 1,
                challengesCompletedInWeek: myStats?.challengesCompleted ?? 0,
                streakDays: 0,
                allChallengesCompleted: myStats?.challengesCompleted === challenges.length && challenges.length > 0,
                firstPlaceCount: myPosition === 1 ? 1 : 0,
                challengesCreated: 0,
                peerHelped: 0,
              }} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}