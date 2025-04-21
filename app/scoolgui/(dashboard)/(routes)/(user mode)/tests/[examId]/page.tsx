"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BackButton } from "@/components/BackButton";
import { PageLoader } from "@/components/page-loader";

interface UserEvaluation {
  evaluationId: string;
  status: "EN_ATTENTE" | "EN_COURS" | "VALIDE";
}

interface Evaluation {
  id: string;
  nom: string;
  duree: number;
  description: string;
  userEvaluation?: UserEvaluation | null;
}

interface Matiere {
  id: string;
  nom: string;
  description?: string;
  evaluations: Evaluation[];
}

const ExamDetailsPage = () => {
  const { examId } = useParams();
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [examenNom, setExamenNom] = useState<string>("");
  const [examenDescription, setExamenDescription] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!examId) return;

    const fetchMatieres = async () => {
      try {
        // Fetch exam name
        const examResponse = await fetch(`/api/examens/${examId}`);
        if (!examResponse.ok) {
          throw new Error("Erreur lors de la récupération du nom de l'examen.");
        }
        const examData = await examResponse.json();
        setExamenNom(examData.nom);
        setExamenDescription(examData.description)

        // Fetch matieres
        const matieresResponse = await fetch(`/api/examens/${examId}/matieres`);
        if (!matieresResponse.ok) {
          if (matieresResponse.status === 403) {
            const data = await matieresResponse.json();
            setError(data.error); // Définir l'erreur si l'utilisateur n'a pas payé
          } else {
            throw new Error("Erreur lors de la récupération des matières.");
          }
          return;
        }

        const matieresData = await matieresResponse.json();
        console.log("📌 Matières reçues :", matieresData);

        setMatieres(Array.isArray(matieresData) ? matieresData : []);
      } catch (error) {
        console.error("❌ Erreur lors du chargement des matières :", error);
        alert("Erreur lors du chargement des matières.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMatieres();
  }, [examId]);

  console.log("Name", examenNom)

  if (isLoading) {
    return <PageLoader />;
  }
  if (error) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-center text-red-500">{error}</p>
        <div className="text-center mt-4">
          <Link href={`/scoolgui/tests`}>
            <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition">
              💳 Vous devez Payer pour accéder à l&apos;examen
            </button>
          </Link>
        </div>
      </div>
    );
  }
  if (matieres.length === 0) return <p className="text-center text-red-500">❌ Aucune matière trouvée.</p>;

  return (
    <div className="container mx-auto p-6">
      <BackButton />
      {/* ✅ En-tête avec bouton du relevé de notes */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">📚 Examen: {examenNom}</h1>
        <Link href={`/scoolgui/tests/${examId}/releve`}>
          <button className="px-4 py-2 text-sm font-medium border border-gray-300 rounded hover:bg-secondary transition">
            📊 Voir mon relevé de notes
          </button>
        </Link>
      </div>
      <div
        className="prose max-w-none text-sm"
        dangerouslySetInnerHTML={{ __html: examenDescription || "Pas de description disponible." }}
      />

      <h2 className="text-lg font-semibold text-gray/10 mb-4">Matières de l&apos;examen</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {matieres.map((matiere) => (
          <div key={matiere.id} className="border p-5 rounded-lg shadow-sm bg-primary/10">
            <h3 className="text-lg font-medium text-gray/10">{matiere.nom}</h3>
            <div
              className="prose max-w-none text-sm"
              dangerouslySetInnerHTML={{ __html: matiere.description || "Pas de description disponible." }}
            />
            {/* 📌 Liste des évaluations */}
            {matiere.evaluations.length > 0 ? (
              matiere.evaluations.map((evaluation) => (
                <div key={evaluation.id} className="mt-4 p-3 bg-secondary rounded">
                  <h4 className="text-md font-medium text-primary">{evaluation.nom}</h4>
                  <p className="text-sm text-primary">⏳ Durée : {evaluation.duree} min</p>

                  {/* ✅ Vérification du statut de l'évaluation */}
                  {evaluation.userEvaluation ? (
                    evaluation.userEvaluation.status === "VALIDE" ? (
                      <Link href={`/scoolgui/tests/${examId}/matiere/${matiere.id}/evaluation/${evaluation.id}/correction`}>
                        <button className="mt-2 px-4 py-2 text-sm bg-gray-800 text-white rounded hover:bg-gray-900 transition">
                          📄 Voir la correction
                        </button>
                      </Link>
                    ) : (
                      <p className="mt-2 px-3 py-1 text-sm rounded bg-yellow-100 text-yellow-700 font-medium">
                        ⏳ En attente de correction...
                      </p>
                    )
                  ) : (
                    <Link href={`/scoolgui/tests/${examId}/matiere/${matiere.id}`}>
                      <button className="mt-2 px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition">
                        Passer l&apos;évaluation
                      </button>
                    </Link>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-red-500 mt-2">❌ Aucune évaluation disponible</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExamDetailsPage;