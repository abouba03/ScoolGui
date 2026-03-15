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
import BadgeList from "./_components/BadgeList";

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
    <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
      {/* Hero */}
      <div className="mb-8">
        <Card className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-7 bg-gradient-to-br from-primary/8 via-background to-secondary/5 ring-1 ring-primary/10 border-0 shadow-lg">
          <div className="absolute -left-20 -top-20 w-56 h-56 rounded-full opacity-20 bg-primary/20 blur-3xl" />
          <div className="absolute -right-16 -bottom-16 w-52 h-52 rounded-full opacity-15 bg-secondary/30 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">Défis & Classement</h1>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-xl">Relevez des défis, gagnez des récompenses et comparez vos progrès avec la classe. Rapide, motivant et efficace.</p>
              <div className="mt-4 flex gap-3 flex-wrap">
                <Link href={`?all=1`} className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold shadow-sm hover:opacity-95">Voir tous les challenges</Link>
                <span className="inline-flex items-center px-3 py-2 rounded-lg border border-primary/10 text-xs sm:text-sm text-muted-foreground bg-background/60">{challenges.length} actif{challenges.length > 1 ? "s" : ""}</span>
              </div>
            </div>
            <div className="flex md:flex-col items-center md:items-end gap-2 md:gap-1">
              <div className="text-[11px] sm:text-xs text-muted-foreground">Progression</div>
              <div className="text-base sm:text-2xl font-extrabold text-primary">{myStats ? `${myStats.progress}%` : '—'}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Nouveau header horizontal Mes Statistiques */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-2xl shadow-lg px-4 sm:px-6 py-4 sm:py-5 ring-1 ring-primary/10 dark:ring-secondary/20">
          <div className="flex items-center gap-2 sm:gap-3 mb-4">
            <Star className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            <span className="text-lg sm:text-xl font-bold text-primary dark:text-white">Mes Statistiques</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-background/70 px-3 py-2 ring-1 ring-primary/10">
              <Trophy className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Position actuelle</p>
                <p className="text-base sm:text-lg font-bold text-primary dark:text-white">
                  {myPosition > 0 ? `${myPosition}${myPosition === 1 ? "er" : "ème"}` : "Non classé"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-background/70 px-3 py-2 ring-1 ring-primary/10">
              <Star className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Score total</p>
                <p className="text-base sm:text-lg font-bold text-primary dark:text-white">
                  {myStats ? myStats.score * 3 : 0} pts
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-background/70 px-3 py-2 ring-1 ring-primary/10">
              <Medal className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Challenges faits</p>
                <p className="text-base sm:text-lg font-bold text-primary dark:text-white">
                  {myStats?.challengesCompleted ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-7">
        <div className="xl:col-span-8 space-y-6">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
                {displayChallenges
                  .filter(c => !completedChallengeIds.has(c.id))
                  .map((challenge, idx) => {
                    const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
                    const icon = challengeIcons[idx % challengeIcons.length];
                    return (
                      <Card
                        key={challenge.id}
                        className="group h-full flex flex-col rounded-2xl bg-gradient-to-br from-primary/5 to-background dark:from-primary/10 dark:to-background/95 ring-1 ring-primary/10 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
                      >
                        <div className="absolute top-2 right-2 z-10">
                            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                            Nouveau
                          </Badge>
                        </div>
                        <CardHeader className="pb-2 flex flex-row items-start gap-3 min-h-[108px]">
                          <div className="flex-shrink-0">
                            <div className="rounded-xl bg-primary/10 p-2 shadow-sm ring-1 ring-primary/10">{icon}</div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base sm:text-lg font-bold text-primary dark:text-white line-clamp-1">
                              {challenge.title}
                            </CardTitle>
                            <CardDescription className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-300">
                              {challenge.description}
                            </CardDescription>
                          </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 flex-1">
                          <div className="flex flex-wrap gap-2 items-center">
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
                            <div className="mt-auto pt-2">
                            <Link
                              href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}`}
                              className="inline-block w-full px-4 py-2.5 rounded-lg bg-primary text-white font-semibold shadow-sm hover:opacity-95 transition text-center"
                            >
                              Commencer le défi
                            </Link>
                            </div>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
                {completedChallenges.map((challenge, idx) => {
                  const userAttempt = attempts.find(a => a.challengeId === challenge.id);
                  const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
                  const icon = challengeIcons[idx % challengeIcons.length];
                  return (
                    <Card
                      key={challenge.id}
                      className="h-full flex flex-col rounded-2xl bg-gradient-to-br from-primary/5 to-background dark:from-primary/10 dark:to-background/95 border border-primary/10 relative overflow-hidden opacity-90 hover:opacity-100 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-green-500 text-white border-none">
                          ✓ Terminé
                        </Badge>
                      </div>
                      <CardHeader className="pb-2 flex flex-row items-start gap-3 min-h-[108px]">
                        <div className="flex-shrink-0">
                          <div className="rounded-xl bg-green-100 p-2 shadow-sm ring-1 ring-green-200">
                            <Trophy className="h-6 w-6 text-green-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base sm:text-lg font-bold text-gray-700 dark:text-gray-300 line-clamp-1">
                            {challenge.title}
                          </CardTitle>
                          <CardDescription className="line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                            {challenge.description}
                          </CardDescription>
                        </div>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-3 flex-1">
                        <div className="flex flex-wrap gap-2 items-center">
                          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                            Score : {(userAttempt?.score ? userAttempt.score * 3 : 0)} pts
                          </Badge>
                          <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                            Récompense : {challenge.reward ?? "?"}
                          </Badge>
                        </div>
                        <div className="mt-auto pt-2">
                        <Link
                          href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}/resultat`}
                          className="inline-block w-full px-4 py-2.5 rounded-lg bg-primary/10 text-primary font-semibold shadow-sm hover:opacity-90 transition text-center"
                        >
                          Voir les résultats
                        </Link>
                        </div>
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

        <div className="xl:col-span-4 space-y-6 xl:sticky xl:top-4 xl:self-start">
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
                      <div className="mt-1.5 h-1.5 rounded-full bg-primary/10 overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(student.progress, 100)}%` }} />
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