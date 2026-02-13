"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { useUser } from "@clerk/nextjs";
import { CheckCircle, ChevronRight } from "lucide-react";
import { PageLoader } from "@/components/page-loader";
import QuillViewer from "@/components/QuillViewer";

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
    return <PageLoader/>
  }

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];

  const handleNextQuestion = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    }
  };

  const handleAnswer = (selectedAnswerId: string) => {
    setSelectedAnswer(selectedAnswerId);
    setResponses((prev) => {
      const updated = [...prev];
      const index = updated.findIndex((res) => res.id === currentQuestion.id);
      if (index !== -1) {
        updated[index].selectedAnswerId = selectedAnswerId;
      } else {
        updated.push({ id: currentQuestion.id, selectedAnswerId });
      }
      return updated;
    });
  };

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-background p-6">
      <div className="w-full max-w-2xl bg-card text-foreground border rounded-lg shadow-sm p-6 text-center">
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
        <p className="mt-2 text-muted-foreground">{quiz.description}</p>
      </div>

      <div className="mt-4 text-sm text-muted-foreground">
        Question {currentIndex + 1} / {totalQuestions}
      </div>

      <div className="w-full max-w-2xl bg-card text-foreground border rounded-lg shadow-sm p-6 mt-4">
        <div className="mb-2">
          <QuillViewer html={currentQuestion.text} className="font-semibold text-lg m-0 p-0" />
        </div>
        <div className="space-y-3 mt-4">
          {currentQuestion.answers.map((answer) => (
            <div
              key={answer.id}
              className={`p-3 border rounded-lg cursor-pointer transition text-center font-medium ${
                selectedAnswer === answer.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted border-border hover:bg-muted/60"
              }`}
              onClick={() => handleAnswer(answer.id)}
            >
              <QuillViewer html={answer.text} className="m-0 p-0" />
            </div>
          ))}
        </div>
      </div>

      <div className="w-full max-w-2xl flex justify-between mt-6">
        {currentIndex > 0 && (
          <button
            onClick={() => setCurrentIndex((prev) => prev - 1)}
            className="px-6 py-3 bg-muted text-foreground border rounded-lg hover:bg-muted/70 transition shadow-sm"
          >
            Précédent
          </button>
        )}
        {currentIndex < totalQuestions - 1 && (
          <button
            onClick={handleNextQuestion}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition shadow-sm flex items-center"
          >
            Suivant <ChevronRight className="ml-2 w-5 h-5" />
          </button>
        )}
        {currentIndex === totalQuestions - 1 && (
          <button
            onClick={handleSubmitQuiz}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm flex items-center"
          >
            <CheckCircle className="mr-2 w-5 h-5" />
            Terminer
          </button>
        )}
      </div>
    </div>
  );
}