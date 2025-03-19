import { useState } from "react";
import { Reponse, Exercice } from "../page";

interface AudioResponseProps {
  exercice: Exercice;
  reponse: Reponse;
  onNoteChange: (exerciceId: string, reponseId: string, value: number) => void;
  onCommentChange: (exerciceId: string, reponseId: string, value: string) => void;
}

const AudioResponse: React.FC<AudioResponseProps> = ({
  exercice,
  reponse,
  onNoteChange,
  onCommentChange,
}) => {
  // Gère l'état de la note sélectionnée
  const [selectedNote, setSelectedNote] = useState<number>(reponse.note || 0);

  const handleNoteSelection = (value: number) => {
    setSelectedNote(value); // Met à jour l'état local
    onNoteChange(exercice.id, reponse.id, value); // Notifie le parent
  };

  return (
    <div className="border p-3 mt-2 rounded bg-primary/10 shadow-sm">
      {/* Lien pour écouter l'audio */}
      <strong>🔊 Audio :</strong>
      <a
        href={reponse.fichierUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-500 underline"
      >
        Écouter l&apos;audio
      </a>

      {/* Liste des notes sous forme de cases */}
      <div className="mt-3">
        <strong>Attribuer une note :</strong>
        <div className="flex gap-2 mt-1">
          {Array.from({ length: exercice.points + 1 }, (_, i) => i).map((note) => (
            <button
              key={note}
              className={`px-3 py-1 rounded border ${
                selectedNote === note ? "bg-blue-600 text-white hover:bg-blue-500" : "bg-gray/10 border border-gray-300 hover:bg-primary/15"
              }`}
              onClick={() => handleNoteSelection(note)}
            >
              {note}
            </button>
          ))}
        </div>
        <p className="mt-2">
          <strong>Note sélectionnée :</strong> {selectedNote}
        </p>
      </div>

      {/* Champ pour le commentaire */}
      <label className="block mt-3">
        <strong>Commentaire :</strong>
        <textarea
          value={reponse.commentaire ?? ""}
          onChange={(e) =>
            onCommentChange(exercice.id, reponse.id, e.target.value)
          }
          className="mt-1 bg-primary/10 block w-full border rounded p-2"
          placeholder="Ajouter un commentaire..."
        />
      </label>
    </div>
  );
};

export default AudioResponse;
