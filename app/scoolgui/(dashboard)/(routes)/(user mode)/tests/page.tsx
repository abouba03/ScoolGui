import { prisma } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import PayButton from "./_components/PayButton";
import { currentUser } from "@clerk/nextjs";
import { Book, FileText, CheckCircle } from "lucide-react"; // Import des icônes

const TestsPage = async () => {
  const user = await currentUser();
  if (!user) return <div className="text-center text-red-500">❌ Accès non autorisé.</div>;

  // 🔹 Récupérer tous les examens de l'utilisateur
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

  // 🔹 Filtrer les examens achetés
  const purchasedExams = examens.filter((examen) => examen.purchases.length > 0);

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-4xl font-bold text-center text-primary">Examens</h1>
      <p className="text-center text-primary mt-2 max-w-xl mx-auto">
        Retrouvez ici les examens disponibles et ceux que vous avez déjà achetés.
      </p>

      {/* 📌 Autres examens disponibles */}
      <div className="mt-12">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {examens.map((examen) => {
            if (examen.purchases.length > 0) return null;

            return (
              <div key={examen.id} className="group hover:shadow-sm transition overflow-hidden border rounded-lg p-3 h-full">
                <div className="w-full aspect-video rounded-md overflow-hidden z-10">
                <img className="w-full h-full object-cover" alt={examen.nom} src={examen.img ?? "/default-image.jpg"} />
                </div>
                <div className="flex flex-col pt-2">
                  <h2 className="text-lg md:text-base font-medium group-hover:text-sky-700 transition line-clamp-2 flex items-center gap-2">
                    <Book className="w-5 h-5 text-blue-600" /> {examen.nom}
                  </h2>
                  <div className="my-3 flex items-center gap-x-2 text-sm md:text-xs">
                    <div className="flex items-center gap-x-1 text-slate-500">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <span>{examen.matieres.reduce((total, matiere) => total + matiere.evaluations.length, 0)} évaluations</span>
                    </div>
                  </div>
                  <p className={`text-md md:text-sm font-medium ${examen.isFree ? "text-green-600" : "text-red-600"}`}>
                    {examen.isFree ? "Gratuit" : ` ${examen.prix}GNF`}
                  </p>
                  {examen.isFree ? (
                    <Link href={`/scoolgui/tests/${examen.id}`}>
                      <button className="mt-4 w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition">
                        🎯 Voir les matières
                      </button>
                    </Link>
                  ) : (
                    <PayButton examenId={examen.id} isFree={examen.isFree} prix={examen.prix || 0} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TestsPage;
