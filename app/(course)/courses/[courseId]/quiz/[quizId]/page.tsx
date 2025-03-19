"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { useUser } from "@clerk/nextjs";
import { CheckCircle, ChevronRight } from "lucide-react";

interface Quiz {
  title: string;
  description: string;
  questions: {
    id: string;
    text: string;
    answers: { id: string; text: string }[];
  }[];
}

export default function QuizPage() {
  const { courseId, quizId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const clerkId = user?.id;
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<{ id: string; selectedAnswerId: string }[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`/api/courses/${courseId}/quizzes/${quizId}`);
        setQuiz(response.data);
      } catch (error) {
        toast.error("❌ Erreur lors du chargement du quiz.");
      }
    };
    fetchQuiz();
  }, [courseId, quizId]);

  const handleSubmitQuiz = async () => {
    if (!quiz) {
      toast.error("⚠️ Quiz non chargé.");
      return;
    }

    try {
      await axios.post(`/api/courses/${courseId}/quizzes/${quizId}/submit`, {
        clerkId,
        questions: responses,
      });
      toast.success("✅ Quiz soumis avec succès !");
      router.push(`/courses/${courseId}/quiz/${quizId}/result`);
    } catch (error) {
      toast.error("❌ Erreur lors de la soumission du quiz.");
    }
  };

  if (!quiz) {
    return <div className="flex justify-center items-center h-screen text-gray/10">Chargement...</div>;
  }

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];

  const handleNextQuestion = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null); // 🔹 Réinitialiser la sélection pour la prochaine question
    }
  };

  const handleAnswer = (selectedAnswerId: string) => {
    setSelectedAnswer(selectedAnswerId);
    setResponses((prev) => {
      const updatedResponses = [...prev];
      const existingIndex = updatedResponses.findIndex((res) => res.id === currentQuestion.id);
      if (existingIndex !== -1) {
        updatedResponses[existingIndex].selectedAnswerId = selectedAnswerId;
      } else {
        updatedResponses.push({ id: currentQuestion.id, selectedAnswerId });
      }
      return updatedResponses;
    });
  };

  return (
    <div className="flex flex-col items-center w-full h-screen bg-gray/10 p-6">
      {/* ✅ En-tête du quiz */}
      <div className="w-full max-w-2xl bg-primary/10 shadow-md rounded-lg p-6 text-center">
        <h1 className="text-2xl font-bold text-gray/10">{quiz.title}</h1>
        <p className="text-gray/10 mt-2">{quiz.description}</p>
      </div>

      {/* 📌 Indicateur de progression */}
      <div className="mt-4 text-sm text-gray/10">
        Question {currentIndex + 1} / {totalQuestions}
      </div>

      {/* ✅ Question Card */}
      <div className="w-full max-w-2xl bg-primary/10 shadow-md rounded-lg p-6 mt-4">
        <h2 className="font-semibold text-gray/10 text-lg">{currentQuestion.text}</h2>
        <div className="space-y-3 mt-4">
          {currentQuestion.answers.map((answer) => (
            <div
              key={answer.id}
              className={`p-3 border rounded-lg cursor-pointer transition text-center font-medium ${
                selectedAnswer === answer.id
                  ? "bg-blue-500 text-white border-blue-700"
                  : "bg-primary/10 border-gray-300 hover:bg-primary/20"
              }`}
              onClick={() => handleAnswer(answer.id)}
            >
              {answer.text}
            </div>
          ))}
        </div>
      </div>

      {/* ✅ Boutons de navigation */}
      <div className="w-full max-w-2xl flex justify-between mt-6">
        {currentIndex > 0 && (
          <button
            onClick={() => setCurrentIndex((prev) => prev - 1)}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition shadow-md"
          >
            Précédent
          </button>
        )}
        {currentIndex < totalQuestions - 1 && (
          <button
            onClick={handleNextQuestion}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition shadow-md flex items-center"
          >
            Suivant <ChevronRight className="ml-2 w-5 h-5" />
          </button>
        )}
        {currentIndex === totalQuestions - 1 && (
          <button
            onClick={handleSubmitQuiz}
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition shadow-md flex items-center"
          >
            <CheckCircle className="mr-2 w-5 h-5" />
            Terminer
          </button>
        )}
      </div>
    </div>
  );
}
