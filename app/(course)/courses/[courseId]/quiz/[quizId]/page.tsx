"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { useUser } from "@clerk/nextjs";

interface Quiz {
  title: string;
  description: string;
  questions: {
    id: string;
    text: string;
    answers: {
      id: string;
      text: string;
    }[];
  }[];
}

interface QuizSubmission {
  questions: {
    selectedAnswerId: string;
  }[];
}

export default function QuizPage() {
  const { courseId, quizId } = useParams();
  const router = useRouter();
  const { user } = useUser(); // Utiliser useUser pour obtenir le `clerkId`
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const { register, handleSubmit } = useForm<QuizSubmission>();

  const clerkId = user?.id; // Obtenez le `clerkId` de l'utilisateur connecté

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`/api/courses/${courseId}/quizzes/${quizId}`);
        setQuiz(response.data);
      } catch (error) {
        toast.error("Erreur lors du chargement du quiz");
      }
    };

    fetchQuiz();
  }, [courseId, quizId]);

  const onSubmit = async (data: QuizSubmission) => {
    if (!quiz) {
      toast.error("Quiz non chargé");
      return;
    }

    try {
      const payload = {
        clerkId, // Utilisez le `clerkId` récupéré via Clerk.js
        questions: quiz.questions.map((q, idx) => ({
          id: q.id,
          selectedAnswerId: data.questions[idx].selectedAnswerId,
        })),
      };

      await axios.post(`/api/courses/${courseId}/quizzes/${quizId}/submit`, payload);
      toast.success("Quiz soumis avec succès !");
      router.push(`/courses/${courseId}/quiz/${quizId}/result`);
    } catch (error) {
      toast.error("Erreur lors de la soumission du quiz");
    }
  };

  if (!quiz) {
    return <div>Chargement...</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6">
      <h1>{quiz.title}</h1>
      <p>{quiz.description}</p>
      {quiz.questions.map((question, idx) => (
        <div key={question.id}>
          <h2>{question.text}</h2>
          {question.answers.map((answer) => (
            <label key={answer.id}>
              <input
                type="radio"
                value={answer.id}
                {...register(`questions.${idx}.selectedAnswerId`, { required: true })}
              />
              {answer.text}
            </label>
          ))}
        </div>
      ))}
      <button type="submit">Soumettre</button>
    </form>
  );
}
