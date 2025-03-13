//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(admin mode)\admin\exams\[examId]\page.tsx
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { TitleForm } from "./_components/title-form";
import { DescriptionForm } from "./_components/description-form";
import { ImageForm } from "./_components/image-form";
import { PriceForm } from "./_components/price-form"; // Import du composant PriceForm
import { MatiereForm } from "./_components/matieres-form";

const ExamenIdPage = async ({ params }: { params: { examId: string } }) => {
  const { examId } = params;

  const exam = await prisma.examen.findUnique({
    where: { id: examId },
    include: { matieres: true },
  });

  if (!exam) {
    return redirect("/scoolgui/admin/exams");
  }

  const requiredFields = [exam.nom, exam.description, exam.img];
  const totalFields = requiredFields.length;
  const completedFields = requiredFields.filter(Boolean).length;

  const completionText = `(${completedFields}/${totalFields})`;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-y-2">
          <h1 className="text-2xl font-medium">Gestion de l&apos;examen</h1>
          <span className="text-sm text-slate-700">
            Remplir tous les champs requis {completionText}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
        {/* Partie gauche */}
        <div className="space-y-8">
          <h2 className="text-xl font-medium">Personnalisez votre examen</h2>
          <TitleForm examId={exam.id} initialData={{ nom: exam.nom }} />
          <DescriptionForm
            examId={exam.id}
            initialData={{ description: exam.description || "" }}
          />
          <ImageForm examId={exam.id} initialData={{ img: exam.img || "" }} />
        </div>

        {/* Partie droite */}
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-medium">Chapitre(s)</h2>
            <MatiereForm
              initialData={exam}
              examId={exam.id}
            />
          </div>
          <div>
          <h2 className="text-xl font-medium">Prix</h2>
            <PriceForm examId={exam.id} initialData={{ prix: exam.prix || null }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamenIdPage;
