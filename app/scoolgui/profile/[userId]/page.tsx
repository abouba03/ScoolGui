// app/scoolgui/profile/[userId]/page.tsx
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
      quizResults: true,
      evaluations: {
        include: {
          evaluation: true,
        },
      },
    },
  });

  if (!user) return notFound();

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10">
      {/* Header */}
      <Card className="mb-8 shadow-md">
        <CardHeader className="flex flex-col md:flex-row items-center gap-6 md:items-start">
          <Image
            src={user.image || "/default-avatar.png"}
            alt="Avatar"
            width={110}
            height={110}
            className="rounded-full border object-cover shadow-sm"
          />
          <div className="text-center md:text-left space-y-2">
            <CardTitle className="text-3xl font-semibold">
              {user.firstName} {user.lastName}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-1">
              {user.city && <Badge>{user.city}</Badge>}
              {user.academicLevel && <Badge variant="secondary">{user.academicLevel}</Badge>}
              <Badge variant="outline">{user.role}</Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs Section */}
      <Tabs defaultValue="infos" className="w-full">
        <TabsList className="w-full flex flex-wrap gap-2 justify-center md:justify-start mb-4">
          <TabsTrigger value="infos">👤 Informations</TabsTrigger>
          <TabsTrigger value="scores">🎯 Scores</TabsTrigger>
          <TabsTrigger value="quizzes">🧠 Quiz</TabsTrigger>
          <TabsTrigger value="evaluations">📚 Évaluations</TabsTrigger>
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
                <p className="text-muted-foreground">Aucun score enregistré.</p>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-sm sm:text-base">
                  {user.userScores.map((score) => (
                    <li key={score.id}>Points : <strong>{score.points}</strong></li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quizzes */}
        <TabsContent value="quizzes">
          <Card className="shadow-sm">
            <CardContent className="p-5">
              {user.quizResults.length === 0 ? (
                <p className="text-muted-foreground">Aucun résultat de quiz.</p>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-sm sm:text-base">
                  {user.quizResults.map((result) => (
                    <li key={result.id}>
                      Score : <strong>{result.score}</strong> / {result.maxScore}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Evaluations */}
        <TabsContent value="evaluations">
          <Card className="shadow-sm">
            <CardContent className="p-5">
              {user.evaluations.length === 0 ? (
                <p className="text-muted-foreground">Aucune évaluation enregistrée.</p>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-sm sm:text-base">
                  {user.evaluations.map((evalItem) => (
                    <li key={evalItem.id}>
                      {evalItem.evaluation.nom} — Score :{" "}
                      <strong>{evalItem.score ?? "N/A"}</strong> ({evalItem.status})
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
