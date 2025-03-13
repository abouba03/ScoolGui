//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(user mode)\tests\evaluations\[evaluationId]\correction\page.tsx"use client";
"use client"
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface Response {
  id: string;
  texte?: string;
  note?: number;
  commentaire?: string;
  isCorrect?: boolean;
}

interface Exercice {
  id: string;
  texte: string;
  points: number;
  evaluationReponses: Response[];
}

interface Evaluation {
  id: string;
  nom: string;
  description?: string;
  matiere: { nom: string };
  exercices: Exercice[];
}

const CorrectionPage = () => {
  const { evaluationId } = useParams();
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCorrection = async () => {
      try {
        const response = await fetch(`/api/evaluations/${evaluationId}/correction`);
        if (!response.ok) throw new Error("Erreur lors de la récupération de la correction.");

        const data = await response.json();
        console.log("📌 Correction reçue :", data);

        setEvaluation(data);
      } catch (error) {
        console.error("❌ Erreur lors du chargement de la correction :", error);
        alert("Erreur lors du chargement de la correction.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCorrection();
  }, [evaluationId]);

  if (isLoading) return <p className="text-center text-gray-500">⏳ Chargement de la correction...</p>;
  if (!evaluation) return <p className="text-center text-red-500">❌ Aucune correction trouvée.</p>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold text-center">📄 Correction de lévaluation</h1>
      <p className="text-center text-gray-600">{evaluation.nom}</p>
      <p className="text-center text-gray-500">📚 Matière : {evaluation.matiere.nom}</p>

      <div className="mt-6">
        {evaluation.exercices.map((exercice) => (
          <div key={exercice.id} className="border p-4 rounded-lg shadow-lg mt-4 bg-white">
            <h3 className="text-lg font-semibold">❓ Question : {exercice.texte}</h3>
            <p className="text-gray-600">🎯 Points : {exercice.points}</p>

            {exercice.evaluationReponses.length > 0 ? (
              <div className="mt-4">
                <h4 className="text-md font-semibold">📝 Votre réponse :</h4>
                {exercice.evaluationReponses.map((reponse) => (
                  <div key={reponse.id} className="border p-3 rounded mt-2 bg-gray-100">
                    <p><strong>Réponse :</strong> {reponse.texte || "Aucune réponse donnée"}</p>
                    <p>
                      <strong>✅ Correct ? :</strong>{" "}
                      {reponse.isCorrect ? "✅ Oui" : "❌ Non"}
                    </p>
                    <p><strong>📝 Note :</strong> {reponse.note ?? "Non noté"}</p>
                    <p><strong>💬 Commentaire :</strong> {reponse.commentaire || "Aucun commentaire"}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-red-500 mt-2">❌ Aucune réponse fournie pour cette question.</p>
            )}
          </div>
        ))}
      </div>

      <div className="text-center mt-6">
        <a href="/scoolgui/tests" className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700">
          🔙 Retour aux tests
        </a>
      </div>
    </div>
  );
};

export default CorrectionPage;
