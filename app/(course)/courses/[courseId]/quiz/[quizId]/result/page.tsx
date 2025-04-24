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
      <div className="flex justify-center items-center h-screen text-muted-foreground text-lg">
        ⏳ Chargement des résultats...
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-background px-4">
      <div className="bg-muted shadow-lg rounded-lg p-8 text-center max-w-md w-full border border-border">
        {/* ✅ Icône animée */}
        <CheckCircle className="text-green-500 w-16 h-16 mx-auto mb-4 animate-bounce" />

        {/* 🎉 Titre */}
        <h2 className="text-2xl font-bold text-foreground">🎉 Résultat du Quiz</h2>
        <p className="text-muted-foreground mt-2">Félicitations ! Voici votre note finale :</p>

        {/* 🏆 Score */}
        <div className="mt-6 bg-background py-3 px-4 rounded-lg shadow-sm text-lg font-medium text-foreground border border-border">
          🌟 <span className="text-blue-600 dark:text-blue-400">{result.score}</span> / 20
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
