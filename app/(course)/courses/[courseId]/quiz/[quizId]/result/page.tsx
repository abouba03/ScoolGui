"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { CheckCircle } from "lucide-react";

interface UserQuizResult {
  score: number;
  maxScore: number;
}

export default function QuizResultPage() {
  const { courseId, quizId } = useParams();
  const { user } = useUser();
  const clerkId = user?.id;
  const [result, setResult] = useState<UserQuizResult | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!clerkId) return;
    const fetchResult = async () => {
      try {
        const response = await axios.get(
          `/api/courses/${courseId}/quizzes/${quizId}/result?clerkId=${clerkId}`
        );
        setResult(response.data);
      } catch (error) {
        toast.error("❌ Erreur lors de la récupération des résultats.");
      }
    };
    fetchResult();
  }, [courseId, quizId, clerkId]);

  if (!result) {
    return (
      <div className="flex justify-center items-center h-screen text-gray/10 text-lg">
        ⏳ Chargement des résultats...
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray/10 px-4">
      <div className="bg-primary/10 shadow-lg rounded-lg p-8 text-center max-w-md w-full">
        {/* ✅ Animation et icône */}
        <CheckCircle className="text-green-500 w-16 h-16 mx-auto mb-4 animate-bounce" />

        {/* 🎉 Titre */}
        <h2 className="text-2xl font-bold text-gray/10">🎉 Résultat du Quiz</h2>
        <p className="text-gray/10 mt-2">Félicitations ! Voici votre note finale :</p>

        {/* 🏆 Score Affiché */}
        <div className="mt-6 bg-secondary py-3 px-4 rounded-lg shadow-sm text-lg font-medium text-gray/10 border border-primary/10">
          🌟 <span className="text-blue-600">{result.score}</span> / 20
        </div>

        {/* 🔄 Retour au cours */}
        <button
          onClick={() => router.push(`/courses/${courseId}`)}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition shadow-md"
        >
          Retour au Cours
        </button>
      </div>
    </div>
  );
}
