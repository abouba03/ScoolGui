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
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-6">
          {examens.map((examen) => {
            if (examen.purchases.length > 0) return null;

            return (
              <div key={examen.id} className="bg-primary/10 border rounded-lg shadow-md overflow-hidden transition transform hover:scale-105 hover:shadow-lg">
                {examen.img && (
                  <Image
                    src={examen.img}
                    alt={examen.nom}
                    width={300}
                    height={160}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-4">
                  <h2 className="text-lg font-semibold text-gray/10 flex items-center gap-2">
                    <Book className="w-5 h-5 text-blue-600" /> {examen.nom}
                  </h2>                 
                   <div className="flex items-center justify-between mt-2 text-gray/10 text-sm">
                    <div className="flex items-center gap-1">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <span>{examen.matieres.reduce((total, matiere) => total + matiere.evaluations.length, 0)} évaluations</span>
                    </div>
                  </div>

                  <p className={`font-bold text-sm mt-3 ${examen.isFree ? "text-green-600" : "text-red-600"}`}>
                    {examen.isFree ? "✅ Gratuit" : `💰 ${examen.prix}€`}
                  </p>

                  {/* 📌 Bouton d'accès ou paiement */}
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
