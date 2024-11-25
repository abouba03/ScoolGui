"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";

interface UserQuizResult {
  score: number; // Points obtenus
  maxScore: number; // Points totaux
}

export default function QuizResultPage() {
  const { courseId, quizId } = useParams();
  const { user } = useUser(); // Récupérez l'utilisateur connecté
  const clerkId = user?.id; // Obtenez le clerkId
  const [result, setResult] = useState<UserQuizResult | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!clerkId) return; // Vérifiez que le clerkId est disponible

    const fetchResult = async () => {
      try {
        const response = await axios.get(
          `/api/courses/${courseId}/quizzes/${quizId}/result?clerkId=${clerkId}`
        );
        setResult(response.data);
      } catch (error) {
        toast.error("Erreur lors de la récupération des résultats");
      }
    };
    

    fetchResult();
  }, [courseId, quizId, clerkId]);

  if (!result) return <div>Chargement...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Résultat du Quiz</h1>
      <p className="text-lg mt-4">
        Score : {result.score} / 20
      </p>
      <button
        onClick={() => router.push(`/courses/${courseId}`)}
        className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Retour au cours
      </button>
    </div>
  );
}
