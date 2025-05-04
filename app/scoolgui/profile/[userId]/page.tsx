import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ProfilePageProps {
  params: {
    userId: string;
  };
}

const ProfilePage = async ({ params }: ProfilePageProps) => {
  const user = await prisma.user.findUnique({
    where: { id: params.userId },
    include: {
      userScores: true,
      quizResults: {
        include: { quiz: true },
        orderBy: { updatedAt: "desc" },
      },
      evaluations: {
        include: {
          evaluation: true,
        },
        orderBy: { completedAt: "desc" },
      },
    },
  });

  if (!user) return notFound();

  const totalQuizzes = user.quizResults.length;
  const totalExams = user.evaluations.length;

  const totalScores = [
    ...user.quizResults.map((q) => q.score),
    ...user.evaluations.map((e) => e.score ?? 0),
  ];

  const averageScore =
    totalScores.length > 0
      ? (totalScores.reduce((acc, score) => acc + score, 0) / totalScores.length).toFixed(2)
      : "N/A";

  const bestScore =
    totalScores.length > 0
      ? Math.max(...totalScores).toFixed(2)
      : "N/A";

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10">
      {/* Header */}
      <Card className="mb-8 shadow-md bg-card border-border">
        <CardHeader className="flex flex-col md:flex-row items-center gap-6 md:items-start">
          <Image
            src={user.image || "/default-avatar.png"}
            alt="Avatar"
            width={110}
            height={110}
            className="rounded-full border object-cover shadow"
          />
          <div className="text-center md:text-left space-y-1">
            <CardTitle className="text-3xl font-bold text-foreground">
              {user.firstName} {user.lastName}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-2">
              {user.city && <Badge>{user.city}</Badge>}
              {user.academicLevel && <Badge variant="secondary">{user.academicLevel}</Badge>}
              <Badge variant="outline">{user.role}</Badge>
            </div>
          </div>
        </CardHeader>

        {/* Stats */}
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2 text-center">
          <div>
            <p className="text-muted-foreground text-sm">🎯 Moyenne</p>
            <p className="font-semibold text-lg text-primary">{averageScore}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">🏆 Meilleur score</p>
            <p className="font-semibold text-lg text-green-600 dark:text-green-400">{bestScore}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">📝 Quiz réalisés</p>
            <p className="font-semibold text-lg">{totalQuizzes}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">📚 Examens passés</p>
            <p className="font-semibold text-lg">{totalExams}</p>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Section */}
      <Tabs defaultValue="infos" className="w-full">
        <TabsList className="w-full flex flex-wrap gap-2 justify-center md:justify-start mb-4">
          <TabsTrigger value="infos">👤 Informations</TabsTrigger>
          {/* <TabsTrigger value="scores">🎯 Scores bruts</TabsTrigger> */}
          <TabsTrigger value="quizzes">🧠 Quiz</TabsTrigger>
          <TabsTrigger value="evaluations">📚 Examens</TabsTrigger>
        </TabsList>

        {/* Infos */}
        <TabsContent value="infos">
          <Card className="shadow-sm">
            <CardContent className="p-5 space-y-2 text-sm sm:text-base">
              <p><strong>Email :</strong> {user.email}</p>
              <p><strong>Prénom :</strong> {user.firstName || "Non renseigné"}</p>
              <p><strong>Nom :</strong> {user.lastName || "Non renseigné"}</p>
              <p><strong>Ville :</strong> {user.city || "Non renseignée"}</p>
              <p><strong>École :</strong> {user.school || "Non renseignée"}</p>
              <p><strong>Niveau scolaire :</strong> {user.academicLevel || "Non renseigné"}</p>
              <p><strong>Rôle :</strong> {user.role}</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scores */}
        <TabsContent value="scores">
          <Card className="shadow-sm">
            <CardContent className="p-5">
              {user.userScores.length === 0 ? (
                <p className="text-muted-foreground">Aucun score brut enregistré.</p>
              ) : (
                <ul className="space-y-2">
                  {user.userScores.map((score) => (
                    <li key={score.id} className="flex justify-between border-b pb-1 text-sm">
                      <span>ID score : {score.id.slice(0, 6)}...</span>
                      <span className="text-blue-600">{score.points} pts</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quizzes */}
        <TabsContent value="quizzes">
          <Card className="shadow-sm">
            <CardContent className="p-5 space-y-3">
              {user.quizResults.length === 0 ? (
                <p className="text-muted-foreground">Aucun résultat de quiz.</p>
              ) : (
                user.quizResults.map((result) => (
                  <div key={result.id} className="p-3 border rounded-md bg-muted/50">
                    <div className="flex justify-between text-sm font-medium">
                      <span>{result.quiz?.title || "Quiz inconnu"}</span>
                      <span className="text-blue-600">
                        {result.score} / {result.maxScore}
                      </span>
                    </div>
                    <Progress
                      value={(result.score / result.maxScore) * 100}
                      className="mt-2 h-2"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Mis à jour le {format(new Date(result.updatedAt), "dd MMMM yyyy", { locale: fr })}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Evaluations */}
        <TabsContent value="evaluations">
          <Card className="shadow-sm">
            <CardContent className="p-5 space-y-3">
              {user.evaluations.length === 0 ? (
                <p className="text-muted-foreground">Aucune évaluation enregistrée.</p>
              ) : (
                user.evaluations.map((evalItem) => (
                  <div key={evalItem.id} className="p-3 border rounded-md bg-muted/50">
                    <div className="flex justify-between text-sm font-medium">
                      <span>{evalItem.evaluation.nom}</span>
                      <span className="text-green-600">
                        {evalItem.score ?? "N/A"} / 20
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Statut : {evalItem.status} | Fini le{" "}
                      {evalItem.completedAt
                        ? format(new Date(evalItem.completedAt), "dd MMMM yyyy", { locale: fr })
                        : "Non terminé"}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
