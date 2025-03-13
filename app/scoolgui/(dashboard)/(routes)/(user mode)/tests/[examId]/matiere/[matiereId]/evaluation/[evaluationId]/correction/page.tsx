"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ExerciceType } from "@prisma/client";
import Link from "next/link";

interface Response {
  id: string;
  texte?: string;
  note?: number;
  commentaire?: string;
  isCorrect?: boolean;
  fichierUrl?: string;
  audioUrl?: string;
}

interface Exercice {
  id: string;
  texte: string;
  points: number;
  type: ExerciceType;
  evaluationReponses: Response[];
}

interface Evaluation {
  id: string;
  nom: string;
  matiere: { nom: string };
  exercices: Exercice[];
  scoreFinal?: number;
  status: "EN_ATTENTE" | "EN_COURS" | "VALIDE";
  commentaireGeneral?: string;
}

const CorrectionPage = () => {
  const { examId, matiereId, evaluationId } = useParams();
  const router = useRouter();
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!examId || !matiereId || !evaluationId) return;

    const fetchCorrection = async () => {
      try {
        const response = await fetch(
          `/api/examens/${examId}/matieres/${matiereId}/evaluations/${evaluationId}/correction`
        );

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
  }, [examId, matiereId, evaluationId]);

  if (isLoading) return <p className="text-center text-gray-500">⏳ Chargement de la correction...</p>;
  if (!evaluation) return <p className="text-center text-red-500">❌ Aucune correction trouvée.</p>;

  // 🛠 Trier les exercices par type : QCM -> TRUE_FALSE -> AUDIO -> FICHIER
  const sortedExercices = [...evaluation.exercices].sort((a, b) => {
    const order: Record<ExerciceType, number> = {
      QCM: 1,
      TRUE_FALSE: 2,
      AUDIO: 3,
      FICHIER: 4,
    };
    return order[a.type] - order[b.type];
  });

  // 🎨 Définition des couleurs pour le statut de l'évaluation
  const statusColors: Record<Evaluation["status"], string> = {
    VALIDE: "bg-green-100 text-green-700 border-green-500",
    EN_COURS: "bg-yellow-100 text-yellow-700 border-yellow-500",
    EN_ATTENTE: "bg-red-100 text-red-700 border-red-500",
  };

  return (
    <div className="container mx-auto p-6">
      {/* 🔙 Bouton Retour */}
      <button
        onClick={() => router.back()}
        className="mb-4 px-4 py-2 bg-gray-300 text-black rounded hover:bg-gray-400"
      >
        🔙 Retour
      </button>

      {/* 📌 Résultat Final de l'évaluation */}
      <div className={`p-6 border-l-8 rounded-lg shadow-md ${statusColors[evaluation.status]}`}>
        <h2 className="text-2xl font-bold">🏆 Résultat Final</h2>
        <p className="text-lg font-semibold">{evaluation.nom}</p>
        <p className="text-gray-600">📚 Matière : {evaluation.matiere.nom}</p>
        <p className="text-xl font-bold mt-2">
          🌟 Score obtenu : <span className="text-blue-600">{evaluation.scoreFinal ?? "Non noté"}</span>
        </p>
        <p className="text-lg font-semibold mt-1">
          📌 Statut : <span className="uppercase">{evaluation.status.replace("_", " ")}</span>
        </p>

        {evaluation.commentaireGeneral && (
          <p className="mt-4 p-3 bg-gray-200 rounded-md text-gray-700">
            💬 <strong>Commentaire général :</strong> {evaluation.commentaireGeneral}
          </p>
        )}
      </div>

      {/* ✅ Affichage des questions et corrections */}
      <div className="mt-8">
        <h2 className="text-2xl font-semibold text-blue-600">📌 Questions et corrections</h2>

        {sortedExercices.length > 0 ? (
          sortedExercices.map((exercice) => (
            <div key={exercice.id} className="border p-4 rounded-lg shadow-md mt-4 bg-white">
              <h3 className="text-lg font-semibold text-gray-800">❓ Question : {exercice.texte}</h3>
              <p className="text-gray-600">📌 Type : <strong>{exercice.type}</strong></p>
              <p className="text-gray-600">🎯 Points : {exercice.points}</p>

              {exercice.evaluationReponses.length > 0 ? (
                <div className="mt-4">
                  <h4 className="text-md font-semibold">📝 Votre réponse :</h4>
                  {exercice.evaluationReponses.map((reponse) => (
                    <div key={reponse.id} className="border p-3 rounded mt-2 bg-gray-100">
                      {/* ✅ Affichage des réponses selon le type */}
                      {exercice.type === "AUDIO" && reponse.audioUrl ? (
                        <div className="mt-2">
                          <p><strong>🎧 Réponse audio :</strong></p>
                          <audio controls className="w-full mt-2">
                            <source src={reponse.audioUrl} type="audio/mpeg" />
                            Votre navigateur ne supporte pas l&apos;audio.
                          </audio>
                        </div>
                      ) : exercice.type === "FICHIER" && reponse.fichierUrl ? (
                        <div className="mt-2">
                          <p><strong>📁 Réponse fichier :</strong></p>
                          <a
                            href={reponse.fichierUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline"
                          >
                            📄 Télécharger le fichier
                          </a>
                        </div>
                      ) : (
                        <p><strong>Réponse :</strong> {reponse.texte || "Aucune réponse donnée"}</p>
                      )}

                      {/* ✅ Ne pas afficher "Correct ?" pour AUDIO/FICHIER */}
                      {exercice.type !== "AUDIO" && exercice.type !== "FICHIER" && (
                        <p><strong>✅ Correct ? :</strong> {reponse.isCorrect ? "✅ Oui" : "❌ Non"}</p>
                      )}

                      <p><strong>📝 Note :</strong> {reponse.note ?? "Non noté"}</p>
                      <p><strong>💬 Commentaire :</strong> {reponse.commentaire || "Aucun commentaire"}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-red-500 mt-2">❌ Aucune réponse fournie.</p>
              )}
            </div>
          ))
        ) : (
          <p className="text-red-500 mt-2">❌ Aucune question trouvée pour cette évaluation.</p>
        )}
      </div>

      {/* 🔙 Bouton Retour */}
      <div className="text-center mt-6">
        <Link href={`/scoolgui/tests/${examId}`}>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md">
            🔙 Retour à la matière
          </button>
        </Link>
      </div>
    </div>
  );
};

export default CorrectionPage;
