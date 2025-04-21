//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(user mode)\tests\[examId]\matiere\[matiereId]\_components\evaluationCarousel.tsx

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Exercice } from "@/types/Exercice";
import QuestionCard from "./QuestionCard";
import EvaluationCompleted from "./EvaluationComplete";
import TimeExpired from "./TimeExpired";
import { Clock, ChevronRight, CheckCircle } from "lucide-react";

const EvaluationCarousel = ({
  exercices,
  evaluationId,
  examId,
  userId,
  matiereId,
  dureeTotale,
}: {
  exercices: Exercice[];
  evaluationId: string;
  userId: string;
  examId: string;
  matiereId: string;
  dureeTotale: number;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [evaluationFinished, setEvaluationFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [totalTimeLeft, setTotalTimeLeft] = useState(dureeTotale * 60);
  const [showTimeoutMessage, setShowTimeoutMessage] = useState(false);
  const [finalTimeSpent, setFinalTimeSpent] = useState<number | null>(null);

  const [userResponses, setUserResponses] = useState<
    { exerciceId: string; texte: string | null; fichierUrls: string[] }[]
  >([]);

  const sortedExercices = [...exercices].sort((a, b) => {
    const priority: { [key in Exercice["type"]]: number } = {
      QCM: 0,
      TRUE_FALSE: 1,
      AUDIO: 2,
      FICHIER: 3,
    };
    return priority[a.type] - priority[b.type];
  });

  const totalQuestions = sortedExercices.length;
  const currentQuestion = sortedExercices[currentIndex];

  const sendAllResponsesToServer = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/examens/${examId}/matieres/${matiereId}/evaluations/${evaluationId}/reponses`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            evaluationId,
            responses: userResponses,
            timeSpent: dureeTotale * 60 - totalTimeLeft,
          }),
        }
      );

      if (response.ok) console.log("✅ Temps et réponses enregistrés !");
      else console.error("❌ Erreur lors de l'envoi :", await response.json());
    } catch (error) {
      console.error("🚨 Erreur réseau :", error);
    }
  }, [dureeTotale, totalTimeLeft, examId, matiereId, evaluationId, userId, userResponses]);

  const handleNextQuestion = useCallback(() => {
    setShowTimeoutMessage(false);
    setTimeLeft(30);

    setCurrentIndex((prevIndex) => {
      if (prevIndex < sortedExercices.length - 1) return prevIndex + 1;
      setEvaluationFinished(true);
      return prevIndex;
    });
  }, [sortedExercices.length]);

  const handleEndEvaluation = useCallback(async () => {
    setFinalTimeSpent(dureeTotale * 60 - totalTimeLeft);
    setEvaluationFinished(true);
    sendAllResponsesToServer();
  }, [sendAllResponsesToServer, dureeTotale, totalTimeLeft]);

  const handleAnswer = useCallback(
    (answer: { texte: string | null; fichierUrls: string[] }) => {
      setUserResponses((prev) => {
        const updatedResponses = [...prev];

        const existingResponseIndex = updatedResponses.findIndex(
          (res) => res.exerciceId === currentQuestion.id
        );

        if (existingResponseIndex !== -1) {
          updatedResponses[existingResponseIndex].fichierUrls = [
            ...new Set([
              ...updatedResponses[existingResponseIndex].fichierUrls,
              ...answer.fichierUrls,
            ]),
          ];
        } else {
          updatedResponses.push({
            exerciceId: currentQuestion.id,
            texte: answer.texte,
            fichierUrls: answer.fichierUrls,
          });
        }

        return updatedResponses;
      });
    },
    [currentQuestion.id]
  );

  useEffect(() => {
    if (["QCM", "TRUE_FALSE"].includes(currentQuestion.type)) {
      setShowTimeoutMessage(false);
      setTimeLeft(30);
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setShowTimeoutMessage(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [currentQuestion.type, currentIndex]);

  useEffect(() => {
    if (totalTimeLeft > 0) {
      const globalTimer = setInterval(() => {
        setTotalTimeLeft((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(globalTimer);
    } else {
      handleEndEvaluation();
    }
  }, [totalTimeLeft, handleEndEvaluation]);

  if (evaluationFinished && finalTimeSpent !== null) {
    return <EvaluationCompleted totalQuestions={totalQuestions} timeSpent={finalTimeSpent} />;
  }

  return (
    <div className="flex flex-col items-center w-full h-screen shadow-md border border-primary/10 p-6 space-y-2">
      <div className="w-full max-w-3xl bg-primary/10 shadow-md rounded-lg p-4 flex justify-between items-center">
        <div className="flex items-center space-x-2 font-semibold">
          <Clock className="text-blue-500 w-5 h-5" />
          <span>
            ⏳ {Math.floor(totalTimeLeft / 60)}m {totalTimeLeft % 60}s
          </span>
        </div>
        <div className="text-lg font-medium">
          📍 Q {currentIndex + 1}/{totalQuestions}
        </div>
      </div>

      <div className="p-y-5 w-full max-w-3xl shadow-md rounded-lg p-3 flex flex-col items-center">
        {!showTimeoutMessage ? (
          <>
            <QuestionCard
              exercice={currentQuestion}
              resetTrigger={currentIndex}
              onAnswer={(answer) => handleAnswer(answer)}
            />
            {(["QCM", "TRUE_FALSE"].includes(currentQuestion.type)) && (
              <p className="text-red-500 font-bold mt-2">⏳ Temps restant : {timeLeft}s</p>
            )}
          </>
        ) : (
          <TimeExpired onNext={handleNextQuestion} />
        )}
      </div>

      <div className="w-full max-w-3xl flex justify-end">
        {currentIndex < sortedExercices.length - 1 && (
          <button onClick={handleNextQuestion} className="w-28 py-3 bg-blue-500 flex justify-center text-white rounded-lg hover:bg-blue-600 transition shadow-md">
            Suivant <ChevronRight className="ml-2 w-5 h-5" />
          </button>
        )}

        {currentIndex === sortedExercices.length - 1 && (
          <button
            onClick={handleEndEvaluation}
            className="flex  items-center px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition shadow-md"
          >
            <CheckCircle className="mr-2 w-5 h-5" />
            Terminer
          </button>
        )}

      </div>
    </div>
  );
};

export default EvaluationCarousel;
