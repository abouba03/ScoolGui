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

  const orderedStudentStats = [...studentStats].sort((a, b) => b.score - a.score);
  const rankings = orderedStudentStats.slice(0, 5);

  const currentUserId = user.id;
  const myStats = orderedStudentStats.find(s => s.id === currentUserId);
  const myPosition = orderedStudentStats.findIndex(s => s.id === currentUserId) + 1;

  // Utilise searchParams pour détecter ?all=1
  const showAll = resolvedSearchParams?.all === "1";
  const maxVisible = 2;
  
  // Pour l'affichage limité, prioriser les challenges non faits
  const displayChallenges = showAll ? orderedChallenges : [
    ...incompleteChallenges.slice(0, Math.min(maxVisible, incompleteChallenges.length)),
    ...completedChallenges.slice(0, Math.max(0, maxVisible - incompleteChallenges.length))
  ];

  return (
    <div className="mx-auto w-full max-w-7xl overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6">
      <div className="mb-8">
        <Card className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/75 p-4 shadow-xl backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/70 sm:p-6">
          <div className="absolute -left-20 -top-20 w-56 h-56 rounded-full opacity-20 bg-primary/20 blur-3xl" />
          <div className="absolute -right-16 -bottom-16 w-52 h-52 rounded-full opacity-15 bg-secondary/30 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-3xl">Défis & Classement</h1>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Relevez des défis, gagnez des récompenses et comparez vos progrès avec la classe.
                </p>
              </div>

              <div className="flex items-center gap-2 md:self-start">
                <Link href={`?all=1`} className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
                  Voir tous les challenges
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200">
                <Trophy className="mr-1.5 h-3.5 w-3.5 text-primary" />
                Mes Statistiques
              </Badge>
              <Badge className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                Position actuelle : {myPosition > 0 ? `${myPosition}${myPosition === 1 ? "er" : "ème"}` : "Non classé"}
              </Badge>
              <Badge className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                Score total : {myStats ? myStats.score * 3 : 0} pts
              </Badge>
              <Badge className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                Challenges faits : {myStats?.challengesCompleted ?? 0}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-7">
        <div className="xl:col-span-8 space-y-6">
          {/* Section des challenges non faits */}
          {incompleteChallenges.length > 0 && (
            <div className="space-y-4">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
                  <Target className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-bold text-primary sm:text-xl">Challenges disponibles</h2>
                <Badge className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
                  {incompleteChallenges.length}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {displayChallenges
                  .filter(c => !completedChallengeIds.has(c.id))
                  .map((challenge, idx) => {
                    const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
                    const icon = challengeIcons[idx % challengeIcons.length];
                    return (
                      <Card
                        key={challenge.id}
                        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-white via-primary/5 to-primary/10 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-zinc-800 dark:from-zinc-900 dark:via-primary/5 dark:to-zinc-900"
                      >
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-blue-500 to-violet-500" />
                        <div className="absolute right-3 top-3 z-10">
                          <Badge className="border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                            Nouveau
                          </Badge>
                        </div>

                        <CardHeader className="flex flex-row items-start gap-3 pb-3 pt-5">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary shadow-inner ring-1 ring-primary/10">
                            {icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <CardTitle className="line-clamp-1 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                              {challenge.title}
                            </CardTitle>
                            <CardDescription className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {challenge.description}
                            </CardDescription>
                          </div>
                        </CardHeader>

                        <CardContent className="mt-auto flex flex-col gap-3 pb-5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className="border border-primary/15 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                              Récompense : {challenge.reward ?? "?"}
                            </Badge>
                            {expiresAt && (
                              <Badge className="border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                                <Calendar className="mr-1 h-3.5 w-3.5" />
                                {expiresAt.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                              </Badge>
                            )}
                          </div>

                          <Link
                            href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}`}
                            className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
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
            <div className="mt-8 space-y-4">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shadow-sm">
                  <Trophy className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-bold text-emerald-600 sm:text-xl">Challenges complétés</h2>
                <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {completedChallenges.length}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {completedChallenges.map((challenge, idx) => {
                  const userAttempt = attempts.find(a => a.challengeId === challenge.id);
                  const expiresAt = challenge.expiresAt ? new Date(challenge.expiresAt) : null;
                  const icon = challengeIcons[idx % challengeIcons.length];
                  return (
                    <Card
                      key={challenge.id}
                      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-emerald-900/40 dark:from-emerald-950/20 dark:via-zinc-900 dark:to-zinc-900"
                    >
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-primary" />
                      <div className="absolute right-3 top-3 z-10">
                        <Badge className="border-none bg-emerald-500 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                          Terminé
                        </Badge>
                      </div>

                      <CardHeader className="flex flex-row items-start gap-3 pb-3 pt-5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 ring-1 ring-emerald-200">
                          {icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="line-clamp-1 text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                            {challenge.title}
                          </CardTitle>
                          <CardDescription className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {challenge.description}
                          </CardDescription>
                        </div>
                      </CardHeader>

                      <CardContent className="mt-auto flex flex-col gap-3 pb-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className="border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                            Score : {(userAttempt?.score ? userAttempt.score * 3 : 0)} pts
                          </Badge>
                          <Badge className="border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200">
                            Récompense : {challenge.reward ?? "?"}
                          </Badge>
                          {expiresAt && (
                            <Badge className="border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-200">
                              {expiresAt.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                            </Badge>
                          )}
                        </div>

                        <Link
                          href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}/resultat`}
                          className="mt-2 inline-flex w-full items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-300"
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

        <div className="space-y-6 xl:col-span-4 xl:sticky xl:top-4 xl:self-start">
          <Card className="overflow-hidden rounded-[28px] border border-slate-200 bg-[#edf1f5] shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="bg-[#233548] px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white shadow-sm ring-1 ring-white/10">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black text-white">Classement Top 5</CardTitle>
                  <CardDescription className="text-sm text-slate-300">Les meilleurs élèves de la classe</CardDescription>
                </div>
              </div>
            </div>

            <CardContent className="space-y-2.5 bg-[#edf1f5] p-3 sm:p-3.5">
              {rankings.map((student, idx) => {
                const isCurrentUser = student.id === currentUserId;
                const rankBadge = [
                  "bg-[#f8e7b5] text-[#7d5e1d]",
                  "bg-[#e5e8eb] text-[#4d5865]",
                  "bg-[#f8d7b8] text-[#814a20]",
                  "bg-[#e9edf2] text-[#4d5c6a]",
                ];

                return (
                  <div
                    key={student.id}
                    className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-2.5 py-2.5 shadow-[0_1px_0_rgba(15,23,42,0.04)] transition-all duration-200 ${
                      isCurrentUser ? "ring-1 ring-slate-300" : ""
                    }`}
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${idx < 3 ? rankBadge[idx] : "bg-[#eef2f6] text-[#495b70]"}`}>
                      {idx < 3 ? ['1', '2', '3'][idx] : idx + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate text-[15px] font-semibold text-slate-800">
                          {student.name}
                        </p>
                        {isCurrentUser && (
                          <span className="shrink-0 rounded-full bg-slate-800 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white">
                            Vous
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="ml-auto min-w-[66px] shrink-0 text-right">
                      <div className="text-[8px] font-bold uppercase tracking-[0.18em] text-slate-500">Pts</div>
                      <div className="text-lg font-black leading-none text-slate-800">{student.score * 3}</div>
                    </div>
                  </div>
                );
              })}

              {myPosition > 5 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3">
                  <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600">Votre position</p>
                  <div className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-sm">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-black text-white">
                      {myPosition}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-slate-800">{myStats?.name}</p>
                    </div>
                    <div className="ml-auto min-w-[60px] text-right">
                      <div className="text-[8px] font-bold uppercase tracking-[0.18em] text-slate-500">Pts</div>
                      <div className="text-base font-black leading-none text-slate-800">{myStats ? myStats.score * 3 : 0}</div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white shadow-sm ring-1 ring-white/10">
                  <Medal className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-white sm:text-lg">Mes Réalisations</CardTitle>
                  <CardDescription className="text-xs text-slate-300">Badges et récompenses obtenues</CardDescription>
                </div>
              </div>
            </div>

            <CardContent className="p-3 sm:p-4">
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