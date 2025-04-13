//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(user mode)\tests\[examId]\matiere\[matiereId]\_components\QuestionCard.tsx

"use client";

import { Exercice } from "@/types/Exercice";
import TrueFalseQuestion from "./TrueFalseQuestion";
import AudioRecorder from "./AudioRecorder";
import FileUpload from "./FileUpload";
import QCMQuestion from "./QCMQuestion";

const QuestionCard = ({
  exercice,
  resetTrigger,
  onAnswer,
}: {
  exercice: Exercice;
  resetTrigger: number;
  onAnswer: (answer: { texte: string | null; fichierUrls: string[] }) => void;
}) => {
  return (
    <div className="w-full max-w-3xl  mx-auto rounded-lg  p-4">
      {/* 📌 Points & Question */}
      <div className="mb-4">
        <p className="text-sm text-gray-500 font-medium">
          🔹 Cette question vaut{" "}
          <span className="text-blue-600 font-bold">
            {exercice.points} point{exercice.points > 1 ? "s" : ""}
          </span>
        </p>
        <div
          className="prose font-semibold text-center" // Utilisez une classe comme "prose" pour styliser le contenu HTML
          dangerouslySetInnerHTML={{
            __html: exercice.texte || "Aucune description définie.",
          }}
        />
      </div>

      {/* 📝 Type de Question */}
      <div className="">
        {(() => {
          switch (exercice.type) {
            case "QCM":
              if (!exercice.options) {
                return <div className="text-red-500">⚠️ Erreur : Les options sont manquantes.</div>;
              }
              return (
                <QCMQuestion
                  options={exercice.options}
                  onAnswer={(texte) => onAnswer({ texte, fichierUrls: [] })}
                />
              );

            case "TRUE_FALSE":
              return (
                <TrueFalseQuestion
                  onAnswer={(texte) => onAnswer({ texte, fichierUrls: [] })}
                />
              );

            case "AUDIO":
              return (
                <div className="bg-gray-100 rounded-lg ">
                  <AudioRecorder
                    key={exercice.id}
                    onSave={(fichierUrl) => onAnswer({ texte: null, fichierUrls: [fichierUrl] })}
                  />
                </div>
              );

            case "FICHIER":
              return (
                <div className="bg-gray-100 rounded-lg ">
                  <FileUpload
                    onUploadSuccess={(newFileUrls) =>
                      onAnswer({ texte: null, fichierUrls: newFileUrls })
                    }
                    resetTrigger={resetTrigger}
                  />
                </div>
              );

            default:
              return <div className="text-gray-500">⚠️ Type de question non pris en charge.</div>;
          }
        })()}
      </div>
    </div>
  );
};

export default QuestionCard;
