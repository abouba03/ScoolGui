import { prisma } from "@/lib/db";
import { getCurrentUser, checkAdminAccess } from "@/lib/utils/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface PageProps {
  params: { id: string; challengeId: string };
}

export default async function ManageChallengePage({ params }: PageProps) {
  const { id: classroomId, challengeId } = params;

  await checkAdminAccess();
  const user = await getCurrentUser();
  if (!user) redirect("/unauthorized");

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId, classroomId },
    include: { questions: true },
  });

  if (!challenge) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center py-20 border rounded-xl border-dashed bg-muted/30 shadow-sm">
          <h2 className="text-2xl font-semibold mb-3">Challenge introuvable</h2>
          <p className="text-muted-foreground mb-6">
            Ce challenge n'existe pas ou a été supprimé.
          </p>
          <Button asChild>
            <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}?tab=challenges`}>
              Retour aux challenges
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // --- Actions server pour update/supprimer challenge et questions ---
  async function updateChallenge(formData: FormData) {
    "use server";
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const icon = formData.get("icon") as string;
    const reward = formData.get("reward") as string;

    await prisma.challenge.update({
      where: { id: challengeId },
      data: { title, description, icon, reward },
    });

    redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}/challenges/${challengeId}`);
  }

  async function deleteChallenge() {
    "use server";
    await prisma.challenge.delete({ where: { id: challengeId } });
    redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}?tab=challenges`);
  }

  async function updateQuestion(formData: FormData) {
    "use server";
    const questionId = formData.get("questionId") as string;
    const text = formData.get("text") as string;
    const type = formData.get("type") as string;
    const answer = formData.get("answer") as string;
    const optionsRaw = formData.get("options") as string;

    await prisma.challengeQuestion.update({
      where: { id: questionId },
      data: {
        text,
        type,
        answer,
        options: type === "qcm" && optionsRaw
          ? JSON.stringify(optionsRaw.split("|").map(opt => opt.trim()))
          : null,
      },
    });

    redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}/challenges/${challengeId}`);
  }

  async function deleteQuestion(formData: FormData) {
    "use server";
    const questionId = formData.get("questionId") as string;
    await prisma.challengeQuestion.delete({ where: { id: questionId } });
    redirect(`/scoolgui/admin/virtual-classrooms/${classroomId}/challenges/${challengeId}`);
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost">
          <Link href={`/scoolgui/admin/virtual-classrooms/${classroomId}?tab=challenges`}>
            Retour
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Gérer le challenge</h1>
      </div>
      {/* Formulaire d'édition du challenge */}
      <form action={updateChallenge} className="space-y-4 bg-muted/30 rounded-xl p-6 shadow mb-8">
        <div>
          <label className="block text-sm font-medium mb-1">Titre</label>
          <input
            name="title"
            defaultValue={challenge.title}
            className="w-full rounded border px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            defaultValue={challenge.description}
            className="w-full rounded border px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Icône (nom Lucide ou URL)</label>
          <input
            name="icon"
            defaultValue={challenge.icon || ""}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Récompense</label>
          <input
            name="reward"
            defaultValue={challenge.reward || ""}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <Button type="submit" className="mt-2 w-full">
          Enregistrer les modifications
        </Button>
      </form>
      {/* Liste et édition des questions */}
      <div className="bg-muted/20 rounded-xl p-6 shadow mb-8">
        <h2 className="text-lg font-semibold mb-4">Questions du challenge</h2>
        {challenge.questions.length === 0 ? (
          <div className="text-muted-foreground">Aucune question générée.</div>
        ) : (
          <ol className="space-y-6 list-decimal ml-6">
            {challenge.questions.map((q) => (
              <li key={q.id} className="bg-background rounded-lg p-4 shadow-sm">
                <form action={updateQuestion} className="space-y-2">
                  <input type="hidden" name="questionId" value={q.id} />
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold">Type :</label>
                    <select
                      name="type"
                      defaultValue={q.type}
                      className="rounded border px-2 py-1 text-xs"
                    >
                      <option value="qcm">QCM</option>
                      <option value="vrai-faux">Vrai/Faux</option>
                      <option value="texte">Texte</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1">Texte de la question</label>
                    <input
                      name="text"
                      defaultValue={q.text}
                      className="w-full rounded border px-2 py-1 text-sm"
                      required
                    />
                  </div>
                  {q.type === "qcm" && (
                    <div>
                      <label className="block text-xs mb-1">Options (séparées par |)</label>
                      <input
                        name="options"
                        defaultValue={
                          q.options
                            ? JSON.parse(q.options).join(" | ")
                            : ""
                        }
                        className="w-full rounded border px-2 py-1 text-sm"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs mb-1">Réponse attendue</label>
                    <input
                      name="answer"
                      defaultValue={q.answer}
                      className="w-full rounded border px-2 py-1 text-sm"
                      required
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button type="submit" size="sm">
                      Enregistrer
                    </Button>
                    <form action={deleteQuestion}>
                      <input type="hidden" name="questionId" value={q.id} />
                      <Button type="submit" size="sm" variant="destructive">
                        Supprimer
                      </Button>
                    </form>
                  </div>
                </form>
              </li>
            ))}
          </ol>
        )}
      </div>
      {/* Suppression du challenge */}
      <form action={deleteChallenge}>
        <Button type="submit" variant="destructive" className="w-full">
          Supprimer ce challenge
        </Button>
      </form>
    </div>
  );
}