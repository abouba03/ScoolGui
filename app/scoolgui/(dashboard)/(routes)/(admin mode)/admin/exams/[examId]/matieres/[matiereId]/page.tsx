// pages/admin/examens/[examId]/matieres/[matiereId]/page.tsx

import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { MatiereNameForm } from "./_components/matiereNameForme";
import { MatiereDescriptionForm } from "./_components/matiereDescriptionForm";
import { EvaluationForm } from "./_components/evaluationForm";

const MatiereEditPage = async ({ params }: { params: { examId: string; matiereId: string } }) => {
  const { examId, matiereId } = params;

  // Récupérer la matière
  const matiere = await prisma.matiere.findUnique({
    where: { id: matiereId },
  });

  if (!matiere) {
    return redirect(`/admin/examens/${examId}`);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-medium">Modifier la matière : {matiere.nom}</h1>

      {/* Formulaire pour modifier le nom de la matière */}
      <MatiereNameForm
        initialData={{ nom: matiere.nom }}
        examId={examId}
        matiereId={matiereId}
      />

      {/* Formulaire pour modifier la description de la matière */}
      <MatiereDescriptionForm
        initialData={{ description: matiere.description || "" }}
        examId={examId}
        matiereId={matiereId}
      />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Créer une évaluation pour cette matière</h1>
        <EvaluationForm examId={examId} matiereId={matiereId} />
      </div>
    </div>
  );
};

export default MatiereEditPage;
