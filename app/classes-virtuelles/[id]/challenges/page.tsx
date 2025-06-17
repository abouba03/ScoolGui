import { getCurrentUser } from "@/lib/utils/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import {
  Trophy,
  Medal,
  Star,
  Crown,
} from "lucide-react";
import { prisma } from "@/lib/db";
import ChallengeList from "./_components/challengeList";
import Classement from "./_components/classement";
import BadgeList from "./_components/BadgeList";

interface PageProps {
  params: { id: string };
}

type Challenge = {
  id: string;
  title: string;
  description: string;
  icon?: string;
  reward?: string;
  progress: number;
};

export default async function ChallengesPage({ params }: PageProps) {
  const classroomId = params.id;
  const user = await getCurrentUser();
  if (!user) return null;

  // Récupère tous les challenges pour cette classe
  const challenges: Challenge[] = (await prisma.challenge.findMany({
    where: { classroomId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      icon: true,
      reward: true,
      progress: true,
    },
  })).map((c) => ({
    ...c,
    icon: c.icon ?? undefined,
    reward: c.reward ?? undefined,
  }));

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
  // Récupère tous les élèves inscrits à la classe
  const students = await prisma.virtualClassroomEnrollment.findMany({
    where: { classroomId },
    include: { User: true },
  });

  // Récupère tous les ChallengeAttempt pour ces challenges et ces élèves
  const allAttempts = await prisma.challengeAttempt.findMany({
    where: {
      challengeId: { in: challenges.map(c => c.id) },
      userId: { in: students.map(s => s.studentId) },
    },
    include: { user: true },
  });

  // Calcule le score total et la progression pour chaque élève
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

  // Trie par score décroissant et prend le top 5
  const rankings = studentStats.sort((a, b) => b.score - a.score).slice(0, 5);

  // Pour l'utilisateur courant (statistiques perso)
  const currentUserId = user.id;
  const myStats = studentStats.find(s => s.id === currentUserId);
  const myPosition = studentStats.sort((a, b) => b.score - a.score).findIndex(s => s.id === currentUserId) + 1;
  const myBadges = 2; 

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Défis et Classement</h1>
        <p className="text-muted-foreground">
          Relevez des défis et comparez vos progrès avec vos camarades
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  <CardTitle>Défis Actifs</CardTitle>
                </div>
                <Badge variant="outline" className="bg-primary/10">
                  {challenges.length} challenge{challenges.length > 1 ? "s" : ""} disponible{challenges.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <CardDescription>
                Complétez des défis pour gagner des récompenses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <ChallengeList
                  challenges={challenges}
                  attempts={attempts}
                  classroomId={classroomId}
                />
              </div>
            </CardContent>
          </Card>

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

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                <CardTitle>Mes Statistiques</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <Trophy className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Position actuelle</p>
                    <p className="text-2xl font-bold">{myPosition > 0 ? `${myPosition}${myPosition === 1 ? "er" : "ème"}` : "Non classé"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <Star className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Score total</p>
                    <p className="text-2xl font-bold">{myStats ? myStats.score * 3 : 0} pts</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <Medal className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Badges obtenus</p>
                    <p className="text-2xl font-bold">-</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}