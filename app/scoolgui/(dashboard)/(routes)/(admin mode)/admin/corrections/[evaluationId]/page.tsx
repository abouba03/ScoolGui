'use client'
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import TrueFalseResponse from "./_components/TrueFalseResponse";
import AudioResponse from "./_components/AudioResponse";
import FileResponse from "./_components/FileResponse";
import { ExerciceType } from "@prisma/client";
import QcmResponse from "./_components/QcmResponse";


export type Reponse = {
  id: string;
  texte?: string;
  fichierUrl?: string;
  audioUrl?: string;
  isCorrect?: boolean;
  note?: number;
  commentaire?: string;
}

export type Exercice = {
  id: string;
  texte: string;
  points: number;
  type: ExerciceType;
  evaluationReponses: Reponse[];
}

interface Evaluation {
  id: string;
  user: { firstName: string };
  evaluation: {
    nom: string;
    matiere: { nom: string };
    exercices: Exercice[];
  };
  commentaire?: string; // Ajout de la propriété commentaire
}

const CorrectionDetailPage = () => {
  const params = useParams();
  const evaluationId = params.evaluationId as string;
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [generalComment, setGeneralComment] = useState<string>(""); // Nouvel état pour le commentaire général

  useEffect(() => {
    const fetchEvaluation = async () => {
      if (!evaluationId) return;

      try {
        const response = await fetch(`/api/admin/corrections/${evaluationId}`);
        if (!response.ok) {
          throw new Error("Erreur lors de la récupération de l'évaluation.");
        }
        const data = await response.json();
        setEvaluation(data);
      } catch (error) {
        console.error(error);
        alert("Erreur lors du chargement des détails.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvaluation();
  }, [evaluationId]);

  const handleNoteChange = (exerciceId: string, reponseId: string, value: number) => {
    setEvaluation((prevEvaluation) => {
      if (!prevEvaluation) return prevEvaluation;

      const updatedExercices = prevEvaluation.evaluation.exercices.map((exercice) => {
        if (exercice.id !== exerciceId) return exercice;

        const updatedReponses = exercice.evaluationReponses.map((reponse) =>
          reponse.id === reponseId ? { ...reponse, note: value } : reponse
        );

        return { ...exercice, evaluationReponses: updatedReponses };
      });

      return { ...prevEvaluation, evaluation: { ...prevEvaluation.evaluation, exercices: updatedExercices } };
    });
  };

  const handleCommentChange = (exerciceId: string, reponseId: string, value: string) => {
    setEvaluation((prevEvaluation) => {
      if (!prevEvaluation) return prevEvaluation;

      const updatedExercices = prevEvaluation.evaluation.exercices.map((exercice) => {
        if (exercice.id !== exerciceId) return exercice;

        const updatedReponses = exercice.evaluationReponses.map((reponse) =>
          reponse.id === reponseId ? { ...reponse, commentaire: value } : reponse
        );

        return { ...exercice, evaluationReponses: updatedReponses };
      });

      return { ...prevEvaluation, evaluation: { ...prevEvaluation.evaluation, exercices: updatedExercices } };
    });
  };

  const handleSubmitCorrection = async () => {
    if (!evaluation) return;

    try {
      const response = await fetch(`/api/admin/corrections/${evaluationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reponses: evaluation.evaluation.exercices.flatMap((exercice) =>
            exercice.evaluationReponses.map((reponse) => ({
              id: reponse.id,
              note: reponse.note,
              commentaire: reponse.commentaire,
            }))
          ),
          commentaireGeneral: evaluation.commentaire, // Inclure le commentaire général
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la validation de la correction.");
      }

      alert("Correction envoyée avec succès et note totale mise à jour !");
    } catch (error) {
      console.error("Erreur lors de la validation :", error);
      alert("Erreur lors de la validation.");
    }
  };


  if (isLoading) return <p className="pt-3 text-center text-gray/10">Chargement...</p>;
  if (!evaluation) return <p className="pt-3 text-center text-gray/10">Aucune évaluation trouvée.</p>;

  // Séparer les exercices par type
  const qcmExercices = evaluation.evaluation.exercices.filter(exercice => exercice.type === "QCM");
  const trueFalseExercices = evaluation.evaluation.exercices.filter(exercice => exercice.type === "TRUE_FALSE");
  const audioExercices = evaluation.evaluation.exercices.filter(exercice => exercice.type === "AUDIO");
  const fichierExercices = evaluation.evaluation.exercices.filter(exercice => exercice.type === "FICHIER");

  // Concaténer les exercices dans l'ordre désiré
  const sortedExercices = [
    ...qcmExercices,
    ...trueFalseExercices,
    ...audioExercices,
    ...fichierExercices
  ];

  return (


    <div className="container mx-auto p-6">
      {/* ✅ Bouton "Retour" sans useRouter() */}
      <button
        onClick={() => window.history.back()}
        className="px-4 py-2 bg-primary/10 text-gray/10 border border-gray-400 rounded hover:bg-primary/15 mb-4"
      >
        ⬅ Retour
      </button>
      <h1 className="text-2xl font-bold text-blue/10 mb-4">📌 Correction de l&apos;évaluation</h1>
      <p>
        <strong>Nom :</strong> {evaluation.evaluation.nom}
      </p>
      <p>
        <strong>Matière :</strong> {evaluation.evaluation.matiere.nom}
      </p>
      <p>
        <strong>Élève :</strong> {evaluation.user.firstName}
      </p>

      {sortedExercices.map((exercice) => (
        <div key={exercice.id} className="border p-4 mt-4 rounded-lg bg-primary/10 shadow">
          <p className="text-lg font-semibold text-gray/10">🔸 Exercice :</p>
          <p>{exercice.texte}</p>
          <p>
            <strong>Points :</strong> {exercice.points}
          </p>

          {exercice.evaluationReponses.length > 0 ? (
            <div className="mt-4">
              <h3 className="font-semibold text-blue/10">📌 Réponses de l&apos;élève :</h3>
              {exercice.evaluationReponses.map((reponse) => {
                switch (exercice.type) {
                  case "QCM":
                    return (
                      <QcmResponse
                        key={reponse.id}
                        exercice={exercice}
                        reponse={reponse}
                        onNoteChange={handleNoteChange}
                        onCommentChange={handleCommentChange}
                      />
                    );
                  case "TRUE_FALSE":
                    return (
                      <TrueFalseResponse
                        key={reponse.id}
                        exercice={exercice}
                        reponse={reponse}
                        onNoteChange={handleNoteChange}
                        onCommentChange={handleCommentChange}
                      />
                    );
                  case "AUDIO":
                    return (
                      <AudioResponse
                        key={reponse.id}
                        exercice={exercice}
                        reponse={reponse}
                        onNoteChange={handleNoteChange}
                        onCommentChange={handleCommentChange}
                      />
                    );
                  case "FICHIER":
                    return (
                      <FileResponse
                        key={reponse.id}
                        exercice={exercice}
                        reponse={reponse}
                        onNoteChange={handleNoteChange}
                        onCommentChange={handleCommentChange}
                      />
                    );
                  default:
                    return null;
                }
              })}
            </div>
          ) : (
            <p className="text-gray-500 my-2">Aucune réponse fournie.</p>
          )}
        </div>
      ))}
      ✍️ Commentaire général :

      {/* Champ pour le commentaire général */}
      <div className="mt-6 p-4 bg-primary/10">
        <label htmlFor="general-comment" className="block text-lg font-semibold text-gray/10">
          Commentaire général
        </label>
        <textarea
          id="general-comment"
          value={evaluation?.commentaire || ""}
          onChange={(e) =>
            setEvaluation((prevEvaluation) =>
              prevEvaluation ? { ...prevEvaluation, commentaire: e.target.value } : prevEvaluation
            )
          }
          className="w-full bg-primary/10 mt-2 p-2 border rounded-lg"
          placeholder="Ajoutez un commentaire général ici..."
        />
      </div>

      <button
        onClick={handleSubmitCorrection}
        className="mt-6 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        Valider la correction
      </button>
    </div>
  );
};

export default CorrectionDetailPage;
