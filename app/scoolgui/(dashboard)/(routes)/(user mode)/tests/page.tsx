import { prisma } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import PayButton from "./_components/PayButton";
import { currentUser } from "@clerk/nextjs";
import { Book, FileText, GraduationCap, Award, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import QuillViewer from "@/components/QuillViewer";

const TestsPage = async () => {
  const user = await currentUser();
  if (!user)
    return (
      <div className="text-center text-destructive mt-10">
        ❌ Accès non autorisé.
      </div>
    );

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
    orderBy: {
      type: "asc", // Trier par type pour faciliter le groupement
    },
  });

  // Séparer les examens par catégories
  const examensOfficiels = examens.filter((examen) =>
    ["CEP", "BEPC", "BAC"].includes(examen.type)
  );

  const examensStandard = examens.filter(
    (examen) => examen.type === "STANDART"
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "CEP":
        return "🎓";
      case "BEPC":
        return "📚";
      case "BAC":
        return "🏆";
      case "STANDART":
        return "📖";
      default:
        return "📝";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "CEP":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "BEPC":
        return "bg-green-100 text-green-800 border-green-200";
      case "BAC":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "STANDART":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const ExamenCard = ({ examen }: { examen: (typeof examens)[0] }) => {
    const totalEvaluations = examen.matieres.reduce(
      (sum, matiere) => sum + matiere.evaluations.length,
      0
    );

    const isPurchased = examen.purchases.length > 0;

    // Fonction pour nettoyer le HTML et extraire le texte
    const cleanDescription = (htmlString: string) => {
      if (!htmlString) return "";
      // Supprimer les balises HTML et décoder les entités
      return htmlString
        .replace(/<[^>]*>/g, "") // Supprimer toutes les balises HTML
        .replace(/&nbsp;/g, " ") // Remplacer &nbsp; par des espaces
        .replace(/&amp;/g, "&") // Décoder &amp;
        .replace(/&lt;/g, "<") // Décoder &lt;
        .replace(/&gt;/g, ">") // Décoder &gt;
        .replace(/&quot;/g, '"') // Décoder &quot;
        .trim();
    };

    return (
      <div className="group border bg-card rounded-xl hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col hover:scale-[1.02]">
        {/* Image avec overlay du type */}
        <div className="relative w-full aspect-video rounded-md m-2 overflow-hidden">
          <img
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            alt={examen.nom}
            src={examen.img ?? "/default-image.jpg"}
          />
          <div className="absolute top-2 right-2">
            <Badge
              className={`${getTypeColor(examen.type)} shadow-md font-semibold`}
            >
              {getTypeIcon(examen.type)} {examen.type}
            </Badge>
          </div>
          {isPurchased && (
            <div className="absolute top-2 left-2">
              <Badge className="bg-green-500 text-white shadow-md">
                ✅ Acheté
              </Badge>
            </div>
          )}
        </div>

        <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2 line-clamp-2">
              <Book className="w-5 h-5 text-primary flex-shrink-0" />
              {examen.nom}
            </h3>

            {examen.description && (
              // <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
              //   {cleanDescription(examen.description)}
              // </p>
              <QuillViewer
                html={examen.description || "Pas de description disponible."}
                className="prose max-w-none text-sm text-muted-foreground line-clamp-3 leading-relaxed"
              />
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Book className="w-4 h-4" />
                <span>
                  {examen.matieres.length} matière
                  {examen.matieres.length > 1 ? "s" : ""}
                </span>
              </div>
            </div>

            <div className="mt-2">
              {examen.isFree ? (
                <Badge
                  variant="outline"
                  className="text-green-600 border-green-500 bg-green-50"
                >
                  🆓 Gratuit
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-primary border-primary bg-primary/5"
                >
                  💰 {examen.prix} GNF
                </Badge>
              )}
            </div>
          </div>

          <div className="mt-4">
            {examen.isFree || isPurchased ? (
              <Link href={`/scoolgui/tests/${examen.id}`}>
                <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 transition-all duration-300">
                  🎯 Accéder à l'examen
                </Button>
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
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header moderne */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-green-600 bg-clip-text text-transparent">
              Examens Disponibles
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Préparez-vous aux examens officiels et améliorez vos compétences
            avec nos examens pratiques.
          </p>

          {/* Statistiques */}
          <div className="mt-6 flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              <span>{examensOfficiels.length} examens officiels</span>
            </div>
            <div className="flex items-center gap-2">
              <Book className="h-4 w-4" />
              <span>{examensStandard.length} examens standards</span>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span>{examens.length} examens au total</span>
            </div>
          </div>
        </div>

        <div className="space-y-12">
          {/* Section Examens Officiels */}
          {examensOfficiels.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-primary">
                    Examens Officiels
                  </h2>
                  <p className="text-muted-foreground">CEP • BEPC • BAC</p>
                </div>
                <Badge className="bg-primary/10 text-primary border-primary/20">
                  {examensOfficiels.length} examens
                </Badge>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {examensOfficiels.map((examen) => (
                  <ExamenCard key={examen.id} examen={examen} />
                ))}
              </div>
            </section>
          )}

          {/* Section Examens Standard */}
          {examensStandard.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl">
                  <Book className="h-6 w-6 text-gray-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-700">
                    Examens Standards
                  </h2>
                  <p className="text-muted-foreground">
                    Entraînement et évaluation continue
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className="bg-gray-100 text-gray-700 border-gray-200"
                >
                  {examensStandard.length} tests
                </Badge>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {examensStandard.map((examen) => (
                  <ExamenCard key={examen.id} examen={examen} />
                ))}
              </div>
            </section>
          )}

          {/* Message si aucun examen */}
          {examens.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-muted/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <GraduationCap className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-semibold mb-3">
                Aucun examen disponible
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Les examens seront bientôt disponibles. Revenez plus tard pour
                découvrir nos tests.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestsPage;
