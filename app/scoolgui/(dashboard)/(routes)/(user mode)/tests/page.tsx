import { prisma } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import PayButton from "./_components/PayButton";
import { currentUser } from "@clerk/nextjs";
import { Book, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const TestsPage = async () => {
  const user = await currentUser();
  if (!user) return <div className="text-center text-destructive mt-10">❌ Accès non autorisé.</div>;

  const examens = await prisma.examen.findMany({
    include: {
      matieres: {
        include: {
          evaluations: true,
        },
      },
      purchases: {
        where: {
          clerkId: user.id,
        },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl font-bold text-foreground">🎓 Examens disponibles</h1>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {examens.map((examen) => {
          const totalEvaluations = examen.matieres.reduce(
            (sum, matiere) => sum + matiere.evaluations.length,
            0
          );

          const isPurchased = examen.purchases.length > 0;

          return (
            <div
              key={examen.id}
              className="group border bg-card rounded-xl hover:shadow-md transition overflow-hidden flex flex-col"
            >
              {/* 🖼️ Aspect image préservé comme avant */}
              <div className="w-full aspect-video rounded-md m-2 overflow-hidden z-10">
                <img className="w-full h-full object-cover" alt={examen.nom} src={examen.img ?? "/default-image.jpg"} />
                </div>

              <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Book className="w-5 h-5 text-primary" /> {examen.nom}
                  </h3>

                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    {totalEvaluations} évaluation{totalEvaluations > 1 && "s"}
                  </div>

                  <div className="mt-1">
                    {examen.isFree ? (
                      <Badge variant="outline" className="text-green-600 border-green-500">
                        Gratuit
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-primary border-primary">
                        {examen.prix} GNF
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  {examen.isFree || isPurchased ? (
                    <Link href={`/scoolgui/tests/${examen.id}`}>
                      <Button className="w-full">🎯 Accéder</Button>
                    </Link>
                  ) : (
                    <PayButton
                      examenId={examen.id}
                      isFree={examen.isFree}
                      prix={examen.prix || 0}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TestsPage;
