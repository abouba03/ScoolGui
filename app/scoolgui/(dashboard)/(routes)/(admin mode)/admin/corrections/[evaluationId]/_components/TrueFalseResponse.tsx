import { useEffect } from "react";
import { Reponse, Exercice } from "../page";

interface TrueFalseResponseProps {
  exercice: Exercice;
  reponse: Reponse;
  onNoteChange: (exerciceId: string, reponseId: string, value: number) => void;
  onCommentChange: (exerciceId: string, reponseId: string, value: string) => void;
}

const TrueFalseResponse: React.FC<TrueFalseResponseProps> = ({ exercice, reponse, onNoteChange, onCommentChange }) => {
  // Attribuer la note dès que le composant est rendu
  useEffect(() => {
    const note = reponse.isCorrect ? exercice.points : 0;
    onNoteChange(exercice.id, reponse.id, note);
  }, [exercice.id, reponse.id, reponse.isCorrect, exercice.points, onNoteChange]);

  return (
    <div className="border p-3 mt-2 rounded bg-primary/10 shadow-sm">
      <p><strong>Réponse :</strong> {reponse.texte || "Aucune réponse"}</p>
      <p><strong>Correct ?</strong> {reponse.isCorrect ? <span className="text-green-600">✅ Oui</span> : <span className="text-red-600">❌ Non</span>}</p>

      {/* Affichage de la note attribuée */}
      <p><strong>Note attribuée :</strong> {reponse.isCorrect ? exercice.points : 0}</p>

      {/* Commentaire */}
      <label className="block mt-2">
        <strong>Commentaire :</strong>
        <textarea
          value={reponse.commentaire ?? ""}
          onChange={(e) => onCommentChange(exercice.id, reponse.id, e.target.value)}
          className="mt-1 bg-primary/10 block w-full border rounded p-2"
          placeholder="Ajouter un commentaire..."
        />
      </label>
    </div>
  );
};

export default TrueFalseResponse;
